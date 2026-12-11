const express = require('express');
const cors = require('cors');
const path = require('path');
const Together = require('together-ai');
const { togetherCompletion } = require('./utils/togetherCompletion');
const { createPilot } = require('./utils/pilot');
const createChatRouter = require('./routes/chat');
const createResearchRouter = require('./routes/research');
const createInboxRouter = require('./routes/inbox');
const ChatManager = require('./utils/chatManager');
const { createWebSearch } = require('./utils/webSearch');
const { feedDocument, feedSecurityPolicy } = require('./utils/aeiTechFeed');
const { adminHandoff } = require('./utils/adminHandoff');

function createApp(options = {}) {
const env = options.env || process.env;
const pilot = options.pilot || createPilot({ env });
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
const origins = (env.CHATBOT_ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000').split(',').map(s => s.trim()).filter(Boolean);

// Middleware
app.use(cors({ origin: origins, allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
// This public page contains only a fixed public X profile. All private API routes stay authenticated.
app.get('/integrations/aei-tech', (req, res) => {
  res.set('Content-Security-Policy', feedSecurityPolicy(origins));
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Robots-Tag', 'noindex');
  res.type('html').send(feedDocument(req.query.theme));
});
app.post('/api/auth/login', express.json({ limit: '2kb' }), (req, res) => {
  try { res.json(pilot.login(req.body.account, req.body.password, req.ip)); }
  catch (error) { res.status(error.status || 503).json({ error: error.message, code: error.code || 'login_setup' }); }
});

// Authentication covers the spending endpoint, files, history, and reports.
function requireStaffView(req, res, next) {
  if (!['owner', 'supervisor'].includes(req.auth.id)) {
    return res.status(403).json({ error: 'This view is available to staff accounts.', code: 'staff_only' });
  }
  next();
}
function requireAdmin(req, res, next) {
  if (req.auth.id !== 'owner') return res.status(403).json({ error: 'This view is available only to Admin.', code: 'admin_only' });
  next();
}

app.use('/api', pilot.requireAuth);
app.use('/public', pilot.requireAuth, requireStaffView);
app.use('/api/files', (req, res, next) => {
  // The scholar selector needs the domain list for every signed-in account.
  if (req.method === 'GET' && req.path === '/domains') return next();
  return requireStaffView(req, res, next);
}, express.json({ limit: '12mb' }));
app.use('/api', express.json({ limit: '128kb' }));
app.get('/api/auth/session', (req, res) => res.json({ user: { id: req.auth.id, label: req.auth.label } }));
app.post('/api/auth/logout', (req, res) => { pilot.logout(req.auth); res.json({ success: true }); });
app.get('/api/admin/handoff', requireAdmin, (req, res) => {
  res.json(adminHandoff({ env, settings: pilot.settings }));
});
app.get('/api/feedback', requireStaffView, async (req, res, next) => {
  if (!pilot.settings.storageConfigured) {
    return res.status(503).json({ error: 'The team inbox is unavailable until persistent storage is connected.' });
  }
  try {
    const read = new Set((await pilot.privateItems(req.auth.id, 'feedback-read')).map(x => x.id));
    const reviews = new Map((await pilot.privateItems('owner', 'feedback-review')).map(x => [x.id, x]));
    return res.json({ reports: (await pilot.feedbackReports()).map(report => ({
      ...report, read: read.has(report.id), review: reviews.get(report.id) || { status: 'new', note: '' }
    })) });
  }
  catch (error) { return next(error); }
});
app.get('/api/feedback/status',requireStaffView,async(req,res,next)=>{try{
  const read=new Set((await pilot.privateItems(req.auth.id,'feedback-read')).map(x=>x.id));
  res.json({unread:(await pilot.feedbackReports()).filter(item=>!read.has(item.id)).length});
}catch(e){next(e);}});
app.post('/api/feedback/:id/read',requireStaffView,async(req,res,next)=>{try{
  if(!(await pilot.feedbackReports()).some(item=>item.id===req.params.id)) return res.status(404).json({error:'Report not found.'});
  await pilot.savePrivateItem(req.auth.id,'feedback-read',req.params.id,{readAt:new Date().toISOString()});res.json({read:true});
}catch(e){next(e);}});
app.put('/api/feedback/:id/review', requireAdmin, async (req, res, next) => {
  const { status, note } = req.body || {};
  if (!['new', 'in_progress', 'resolved'].includes(status) || typeof note !== 'string' || note.length > 2000) {
    return res.status(400).json({ error: 'Choose a review status and keep the note within 2,000 characters.' });
  }
  try {
    if (!(await pilot.feedbackReports()).some(report => report.id === req.params.id)) return res.status(404).json({ error: 'Report not found.' });
    const updatedAt = new Date().toISOString();
    await pilot.savePrivateItem('owner', 'feedback-review', req.params.id, { status, note: note.trim(), updatedAt });
    await pilot.savePrivateItem(req.auth.id, 'feedback-read', req.params.id, { readAt: updatedAt });
    res.json({ review: { status, note: note.trim(), updatedAt } });
  } catch (error) { next(error); }
});
app.get('/api/usage', (req, res, next) => req.auth.id === 'tester' ? next() : requireStaffView(req, res, next), async (req, res, next) => {
  try { res.json({ rows: await pilot.rows(req.auth.id), settings: pilot.settings }); }
  catch (error) { next(error); }
});
app.get('/api/usage.csv', (req, res, next) => req.auth.id === 'tester' ? next() : requireStaffView(req, res, next), async (req, res, next) => {
  try { res.type('text/csv').set('Content-Disposition', 'attachment; filename="aei-chatbot-usage.csv"').send(await pilot.csv(req.auth.id)); }
  catch (error) { next(error); }
});

let client;
const complete = options.complete || (async (request, completionOptions) => {
  if (!env.TOGETHER_API_KEY) throw Object.assign(new Error('The AI service is not connected yet.'), { status: 503, code: 'ai_setup' });
  client = client || new Together({ apiKey: env.TOGETHER_API_KEY, maxRetries: 0, timeout: 45000 });
  return togetherCompletion(client, request, completionOptions);
});

// Serve static files
app.use('/public', express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/research', createResearchRouter({ ...options.researchDependencies, pilot }));
const searchWeb = (env.TOGETHER_API_KEY || options.complete) ? createWebSearch(env.TAVILY_API_KEY) : null;
app.use('/api/inbox',createInboxRouter({pilot,manager:options.chatDependencies?.manager||pilot.chatManager||new ChatManager(path.join(pilot.dataDir,'chats')),searchWeb:options.chatDependencies?.searchWeb||searchWeb,...options.inboxDependencies}));
app.use('/api/chat', createChatRouter({ pilot, complete, searchWeb, ...options.chatDependencies }));
app.use('/api/files', options.fileRoutes || require('./routes/files'));

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', { name: error.name, code: error.code });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'The submitted content is too large.' });
  
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ 
      error: 'File too large. Maximum size is 10MB per file.' 
    });
  }
  
  if ((error.message || '').includes('Only .txt files are allowed')) {
    return res.status(400).json({ 
      error: 'Invalid file type. Only .txt files are allowed.' 
    });
  }

  res.status(500).json({ 
    error: 'Internal server error',
    message: 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.originalUrl 
  });
});

app.locals.pilot = pilot;
return app;
}

if (require.main === module) {
  require('dotenv').config();
  const app = createApp();
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Private AEI chatbot listening on port ${port}`));
}

module.exports = { createApp };

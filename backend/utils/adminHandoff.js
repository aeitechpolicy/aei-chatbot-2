const fs = require('node:fs');
const path = require('node:path');
const guide = require('../data/admin-handoff.json');

function adminHandoff({ env = {}, settings = {} } = {}) {
  let libraryCheck = null;
  try {
    const report = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/library-refresh-report.json'), 'utf8'));
    libraryCheck = {
      checkedAt: report.checkedAt || report.startedAt || null,
      complete: report.complete === true,
      runUrl: /^https:\/\/github\.com\/aeitechpolicy\/aei-chatbot-2\/actions\/runs\/\d+$/.test(report.runUrl || '') ? report.runUrl : null,
      failures: Array.isArray(report.failures) ? report.failures.slice(0, 8).map(item => ({
        stage: String(item.stage || '').slice(0, 80), reason: String(item.reason || '').slice(0, 400)
      })) : []
    };
  } catch { /* A missing report is not a successful refresh. */ }
  return {
    ...guide,
    configuration: {
      adminPasswordConfigured: Boolean(env.CHATBOT_ADMIN_PASSWORD),
      databaseConfigured: Boolean(env.DATABASE_URL),
      modelKeyConfigured: Boolean(env.TOGETHER_API_KEY),
      webSearchKeyConfigured: Boolean(env.TAVILY_API_KEY),
      model: settings.model || null,
      storage: settings.storage || null
    },
    libraryCheck
  };
}

module.exports = { adminHandoff };

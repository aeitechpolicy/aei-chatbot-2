// Serve only the public timeline wrapper, on the backend's separate origin.
// No chatbot session, question, history, API key, or user-supplied URL is embedded.
function feedDocument(theme = 'light') {
  const selectedTheme = theme === 'dark' ? 'dark' : 'light';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>AEI tech on X</title><style>body{margin:0;background:transparent;font:14px Arial,sans-serif}a{color:${selectedTheme === 'dark' ? '#bad6e8' : '#315e7c'}}</style></head><body>
<a class="twitter-timeline" data-height="480" data-theme="${selectedTheme}" data-dnt="true" data-chrome="noheader nofooter noborders" href="https://x.com/AEItech">Posts by @AEItech</a>
<script>window.twttr={_e:[],ready:function(f){this._e.push(f)}};twttr.ready(function(t){t.events.bind('rendered',function(){parent.postMessage({type:'aei-tech-feed:ready'},'*')})});</script>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8" onerror="parent.postMessage({type:'aei-tech-feed:unavailable'},'*')"></script></body></html>`;
}
function feedSecurityPolicy(origins) {
  const allowed = [...new Set(origins.map(value => {
    try { const url = new URL(value); return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.origin : null; }
    catch { return null; }
  }).filter(Boolean))];
  return ["default-src 'none'", "script-src 'unsafe-inline' https://platform.twitter.com https://platform.x.com",
    "style-src 'unsafe-inline' https://platform.twitter.com https://platform.x.com",
    'img-src data: https://*.twimg.com https://*.twitter.com https://*.x.com',
    'font-src data: https://*.twimg.com', 'connect-src https://*.twitter.com https://*.x.com https://*.twimg.com',
    'frame-src https://platform.twitter.com https://syndication.twitter.com https://platform.x.com https://syndication.x.com',
    `frame-ancestors ${allowed.length ? allowed.join(' ') : "'none'"}`, "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ');
}
module.exports = { feedDocument, feedSecurityPolicy };

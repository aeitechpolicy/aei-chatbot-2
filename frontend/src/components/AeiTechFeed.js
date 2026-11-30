import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { API_BASE_URL } from '../utils/api';
import '../styles/AeiTechFeed.css';

const PROFILE_URL = 'https://x.com/AEItech';
export default function AeiTechFeed({ theme = 'light', apiBaseUrl = API_BASE_URL }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('idle');
  const frame = useRef(null);
  let backend;
  try { backend = new URL(apiBaseUrl, window.location.href); } catch { backend = null; }
  // A same-origin wrapper would give third-party code access to the private workspace.
  const separateOrigin = Boolean(backend && backend.origin !== window.location.origin);
  const origin = backend?.origin;
  const src = separateOrigin ? `${origin}/integrations/aei-tech?theme=${theme === 'dark' ? 'dark' : 'light'}` : null;
  useEffect(() => {
    if (!attempt || !src) return undefined;
    setStatus('loading');
    const timer = window.setTimeout(() => setStatus('unavailable'), 12000);
    function receive(event) {
      if (event.source !== frame.current?.contentWindow || event.origin !== origin) return;
      if (!['aei-tech-feed:ready', 'aei-tech-feed:unavailable'].includes(event.data?.type)) return;
      window.clearTimeout(timer);
      setStatus(event.data.type === 'aei-tech-feed:ready' ? 'ready' : 'unavailable');
    }
    window.addEventListener('message', receive);
    return () => { window.clearTimeout(timer); window.removeEventListener('message', receive); };
  }, [attempt, src, origin]);
  function load() { setStatus('loading'); setAttempt(value => value + 1); }
  return <section className="aei-social-panel" aria-label="AEI tech on X">
    <div className="aei-social-heading"><div>
      <p className="aei-social-kicker">From AEI tech</p><h2>AEI tech on X</h2>
      <p>Public posts from @AEItech.</p>
    </div><a href={PROFILE_URL} target="_blank" rel="noopener noreferrer">Open @AEItech on X <ArrowUpRight size={14} aria-hidden="true" /></a></div>
    <div className="aei-social-prompt"><span>Load the public feed from X. No chatbot questions or history are included.</span>
      {separateOrigin && <button type="button" className="research-secondary" disabled={status === 'loading'} onClick={load}>{status === 'loading' ? 'Loading…' : status === 'unavailable' ? 'Try loading again' : status === 'ready' ? 'Refresh feed' : 'Load feed'}</button>}
    </div>
    <p className="aei-social-status" role="status">{!separateOrigin ? 'Open the account on X to view public posts.' : status === 'loading' ? 'Loading public posts from X…' : status === 'unavailable' ? 'The X feed is unavailable here. Open the account using the link above.' : status === 'ready' ? 'Public feed loaded from X.' : ''}</p>
    {attempt > 0 && separateOrigin && <iframe key={`${attempt}-${theme}`} ref={frame} src={src} title="AEI tech public X timeline"
      className="aei-social-frame" hidden={status === 'unavailable'} referrerPolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" />}
  </section>;
}

import React, { useEffect, useState } from 'react';
import { API_BASE_URL, apiFetch } from '../utils/api';
import AdminWalkthrough from './AdminWalkthrough';

function guideText(guide) {
  return [guide.title, `Updated ${guide.updatedAt}`, guide.summary,
    ...guide.sections.flatMap(section => [section.title, ...section.blocks.flatMap(block => [block.heading, block.text || '', ...(block.steps || []).map((step, i) => `${i + 1}. ${step}`), ...(block.files || []).map(file => `File: ${file}`), ...(block.links || []).map(link => `${link.label}: ${link.url}`)])]),
    'CHANGE RECORD', ...guide.changes.map(change => `${change.date} — ${change.title}\n${change.summary}\n${change.url || ''}`),
    'No passwords or API keys are stored in this guide. Complete the separate private access sheet outside GitHub.'
  ].filter(Boolean).join('\n\n');
}

export function onboardingText(guide) {
  return ['AEI Chatbot AI onboarding context', `Documentation checked ${guide.updatedAt}`,
    'Prepared Admin handoff: confirm the branch/commit and actual deployments before editing.',
    'STARTER PROMPT', guide.assistantStarter || '', 'TECHNICAL REFERENCE', guide.technicalReference || '',
    'OPERATIONAL GUIDE', guideText(guide),
    'Attach the relevant current source files separately. This text does not supply account access, the full library or a code checkout.'
  ].join('\n\n');
}

export default function AdminHandoff({ onOpenFeedback }) {
  const [guide, setGuide] = useState(null);
  const [active, setActive] = useState('start');
  const [error, setError] = useState('');
  const [practiceOpen, setPracticeOpen] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    apiFetch(`${API_BASE_URL}/api/admin/handoff`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'The Admin guide could not be opened.');
        if (!controller.signal.aborted) setGuide(data);
      }).catch(problem => { if (!controller.signal.aborted) setError(problem.message); });
    return () => controller.abort();
  }, []);
  function downloadGuide(assistant = false) {
    const url = URL.createObjectURL(new Blob([assistant ? onboardingText(guide) : guideText(guide)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = assistant ? 'AEI Chatbot AI Onboarding Context.txt' : 'AEI Chatbot Admin Guide.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (error) return <main className="admin-handoff"><h2>Admin guide</h2><p role="alert">{error}</p></main>;
  if (!guide) return <main className="admin-handoff"><h2>Admin guide</h2><p role="status">Loading the handoff guide…</p></main>;
  const sections = [...guide.sections, { id: 'changes', title: 'Change record' }];
  const config = guide.configuration || {};
  return <main className="admin-handoff">
    <header className="admin-handoff-heading">
      <div><p className="eyebrow">MAINTAINER HANDOFF</p><h2>{guide.title}</h2><p>{guide.summary}</p><p className="source-metadata">Documentation checked {guide.updatedAt}. Configuration checks do not verify provider balance or service availability.</p></div>
      <div className="admin-guide-actions">
        <button type="button" className="research-primary" onClick={() => setPracticeOpen(true)}>Start Admin walkthrough</button>
        <button type="button" className="research-secondary" onClick={onOpenFeedback}>Open feedback inbox</button>
        <button type="button" className="research-secondary" onClick={() => downloadGuide()}>Download guide</button>
        <button type="button" className="research-secondary" onClick={() => window.print()}>Print guide</button>
        {guide.assistantStarter && <button type="button" className="research-secondary" onClick={() => downloadGuide(true)}>Download AI onboarding context</button>}
      </div>
    </header>
    <nav className="admin-guide-tabs" aria-label="Admin guide sections">
      {sections.map(section => <button type="button" key={section.id} aria-pressed={active === section.id} onClick={() => { setActive(section.id); document.querySelector('.admin-handoff')?.scrollTo?.(0, 0); }}>{section.title}</button>)}
    </nav>
    {guide.sections.map(section => <section className="admin-guide-section" key={section.id} hidden={active !== section.id}>
      <h3>{section.title}</h3>
      {section.id === 'sample-walkthrough' && <article className="admin-guide-block"><h4>Try the maintenance process</h4><p>Open a fictional report, record the investigation, verify a source, preview a correction, review practice checks and resolve the report after a simulated release. Highlighted controls show the next action. Each step stays open until Next is selected.</p><button type="button" className="research-primary" onClick={() => setPracticeOpen(true)}>Start guided practice</button></article>}
      <div hidden={section.id === 'sample-walkthrough'}>{section.blocks.map(block => <article key={block.heading} className="admin-guide-block"><h4>{block.heading}</h4>{block.text && <p>{block.text}</p>}{block.steps && <ol>{block.steps.map(step => <li key={step}>{step}</li>)}</ol>}{block.files && <p className="admin-guide-files">Relevant files: {block.files.map((file, i) => <React.Fragment key={file}>{i > 0 && ', '}<code>{file}</code></React.Fragment>)}</p>}{block.links?.map(link => <a className="admin-guide-link" key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</article>)}</div>
      {section.id === 'start' && <article className="admin-guide-block"><h4>Configuration checks</h4><dl className="admin-configuration">
        {[['New Admin password', config.adminPasswordConfigured], ['Database connection setting', config.databaseConfigured], ['Model API key', config.modelKeyConfigured], ['Web-search API key', config.webSearchKeyConfigured]].map(([label, ready]) => <div key={label}><dt>{label}</dt><dd>{ready ? 'Configured' : 'Not configured'}</dd></div>)}
      </dl><p>Only configuration presence is shown. No password, key or connection string is returned.</p></article>}
      {section.id === 'library' && <article className="admin-guide-block"><h4>Most recent recorded refresh check</h4>{guide.libraryCheck ? <><p>{guide.libraryCheck.checkedAt || 'Date not recorded'} — {guide.libraryCheck.complete ? 'The recorded pipeline completed.' : 'Incomplete. This run does not establish a current library.'}</p>{guide.libraryCheck.failures?.length > 0 && <ul>{guide.libraryCheck.failures.map((failure, i) => <li key={i}>{failure.stage}: {failure.reason}</li>)}</ul>}{guide.libraryCheck.runUrl && <a href={guide.libraryCheck.runUrl} target="_blank" rel="noopener noreferrer">Open the recorded workflow run</a>}</> : <p>No current report was found. Review GitHub Actions before claiming a successful refresh.</p>}</article>}
    </section>)}
    <section className="admin-guide-section" hidden={active !== 'changes'}>
      <h3>Change record</h3><p>Verified merged releases are separate from this prepared handoff update. Earlier inherited work is identified as background. Merging a change is distinct from verifying its deployment.</p>
      {guide.changes.map(change => <article className="admin-guide-block" key={change.id}><p className="source-metadata">{change.date} — {change.status}</p><h4>{change.title}</h4><p>{change.summary}</p>{change.files?.length > 0 && <p className="admin-guide-files">Implementation: {change.files.join(', ')}</p>}{change.url && <a href={change.url} target="_blank" rel="noopener noreferrer">Open the recorded change</a>}</article>)}
    </section>
    {practiceOpen && <AdminWalkthrough onClose={() => setPracticeOpen(false)} onOpenFeedback={onOpenFeedback} />}
  </main>;
}

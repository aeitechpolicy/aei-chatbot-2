import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import ResearchDialog from './ResearchDialog';

// Entirely fictional local practice. No API, user history or production inbox access.
const OLD_DATE = '2026-05-12';
const CORRECT_DATE = '2026-05-14';
const TRIAGE_NOTE = 'Verify the publication header and the matching saved source.';
const FINAL_NOTE = 'Publication date checked; metadata corrected; practice checks and live-source review completed. Revision: [verified revision].';
const STEPS = [
  ['Open a report', 'Open the fictional report in the practice inbox. The real inbox receives only material submitted through Send to the team.'],
  ['Record the investigation', 'Choose In progress, add a short review note and save the practice review. A review note does not change the article.'],
  ['Check the source', 'Open the fictional publication header and verify its publication date. Related-article dates and update dates are separate.'],
  ['Prepare the correction', 'Change the sample metadata date to May 14, 2026 and preview the change. Real source corrections are prepared on a GitHub branch.'],
  ['Review and test', 'Run the prepared practice checks and review the sample pull request. These are simulated results, not tests of the live application.'],
  ['Verify the release', 'Simulate deployment, then inspect the corrected source card. In real use, confirm the intended revision on Render and Vercel wherever code changed.'],
  ['Resolve the report', 'Select Resolved, record the verification result and save. In real use, retain the original report and record the actual deployed revision.']
];

export default function AdminWalkthrough({ onClose, onOpenFeedback }) {
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [status, setStatus] = useState('new');
  const [note, setNote] = useState('');
  const [sourceOpen, setSourceOpen] = useState(false);
  const [verified, setVerified] = useState(false);
  const [date, setDate] = useState(OLD_DATE);
  const [patchReady, setPatchReady] = useState(false);
  const [checks, setChecks] = useState(false);
  const [deployed, setDeployed] = useState(false);
  const [releaseVerified, setReleaseVerified] = useState(false);
  const [notice, setNotice] = useState('');
  const heading = useRef(null);
  const finished = step === STEPS.length;
  const done = completed.includes(step);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);
  function mark(index) { setCompleted(items => items.includes(index) ? items : [...items, index]); }
  function move(index) { setNotice(''); setStep(index); }
  function restart() {
    setStep(0); setCompleted([]); setReportOpen(false); setStatus('new'); setNote(''); setSourceOpen(false);
    setVerified(false); setDate(OLD_DATE); setPatchReady(false); setChecks(false); setDeployed(false); setReleaseVerified(false); setNotice('');
  }
  function saveReview() {
    if (!note.trim()) { setNotice('Add a short practice review note before saving.'); return; }
    if (step === 1 && status !== 'in_progress') { setNotice('Choose In progress for this investigation.'); return; }
    if (step === 6 && (!releaseVerified || status !== 'resolved')) { setNotice('Verify the release first, then choose Resolved.'); return; }
    mark(step); setNotice('Practice review saved in this walkthrough only.');
  }
  function preparePatch() {
    if (!verified || date !== CORRECT_DATE) { setNotice('Verify the header, then enter May 14, 2026 for the practice date.'); return; }
    setPatchReady(true); mark(3); setNotice('Practice change prepared; no source file was edited.');
  }
  function demonstrate() {
    // Next fills only this step. A second Next is required to move on.
    if (step === 0) setReportOpen(true);
    if (step === 1) { setStatus('in_progress'); setNote(TRIAGE_NOTE); }
    if (step === 2) { setSourceOpen(true); setVerified(true); }
    if (step === 3) { setDate(CORRECT_DATE); setPatchReady(true); }
    if (step === 4) setChecks(true);
    if (step === 5) { setDeployed(true); setReleaseVerified(true); }
    if (step === 6) { setStatus('resolved'); setNote(FINAL_NOTE); }
    mark(step); setNotice('Example demonstrated. This step stays open until Next is selected again.');
  }
  function next() { if (done) move(step + 1); else demonstrate(); }
  return <ResearchDialog paged scrollKey={step} title="Practice the Admin workflow" onClose={onClose} closeLabel="Close Admin walkthrough" className="guided-demo-dialog admin-practice-dialog">
    <div className="guided-demo-intro"><span className="guided-demo-badge">Admin guided practice</span><p>Fictional report and publication. Practice changes stay inside this walkthrough and are discarded on close. No real reports, article files, deployments or AI requests are involved.</p></div>
    {!finished ? <div className="guided-demo-layout">
      <aside className="guided-demo-guide" aria-label="Admin practice steps">
        <div className="walkthrough-progress"><span>{completed.length} of {STEPS.length} complete</span><progress value={completed.length} max={STEPS.length} aria-label="Admin practice progress" /></div>
        <details className="guided-demo-step-list"><summary>View all seven steps</summary><ol className="guided-demo-checklist">{STEPS.map(([title], index) => <li key={title}><button type="button" disabled={index > step && !completed.includes(index)} aria-current={step === index ? 'step' : undefined} onClick={() => move(index)}><span className={`guided-demo-step-number ${completed.includes(index) ? 'is-complete' : ''}`}>{completed.includes(index) ? <Check size={14} aria-hidden="true" /> : index + 1}</span>{title}</button></li>)}</ol></details>
        <section className="guided-demo-coach"><p className="workspace-kicker">Step {step + 1} of 7</p><h3 ref={heading} tabIndex={-1}>{STEPS[step][0]}</h3><p>{STEPS[step][1]}</p><p className="guided-demo-assist">{done ? 'Review the result for as long as needed. Next continues to the following step.' : 'Try the highlighted control, or select Next to demonstrate this step. Next again continues; nothing advances on a timer.'}</p></section>
      </aside>
      <section className="guided-demo-workspace admin-practice-workspace" aria-label="Fictional Admin practice workspace">
        <div className="guided-demo-workspace-heading"><strong>AEI Chatbot Admin</strong><span>Practice only</span></div>
        {step === 0 && <><h3>Feedback inbox <span className="notification-count">1</span></h3><p>Needs review</p><button type="button" className="admin-practice-report" data-tour-focus={!reportOpen} onClick={() => { setReportOpen(true); mark(0); }}><strong>Incorrect publication date</strong><span>Sample Article A — the saved date differs from the publication header.</span><span>Open sample report</span></button>{reportOpen && <div className="feedback-answer"><strong>Submitted source</strong><p>Sample Article A — May 12, 2026</p><p>Fictional report: “The main publication header shows May 14.”</p><p>Only the submitted source and explanation would appear here, not an entire private chat.</p></div>}</>}
        {(step === 1 || step === 6) && <><h3>Review: Incorrect publication date</h3><div className="feedback-review-controls" data-tour-focus={!done}><label>Practice review status<select value={status} onChange={event => setStatus(event.target.value)}><option value="new">Needs review</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label><label>Practice Admin review note<textarea rows={4} maxLength={2000} value={note} onChange={event => setNote(event.target.value)} /></label><button type="button" className="research-primary" onClick={saveReview}>Save practice review</button></div>{step === 6 && <p>The original report remains available after resolution. A status change alone is not a source correction.</p>}</>}
        {step === 2 && <><h3>Verify the original publication</h3><button type="button" className="research-primary" data-tour-focus={!sourceOpen} onClick={() => setSourceOpen(true)}>Open sample publication header</button>{sourceOpen && <article className="guided-demo-passage" data-tour-focus={!verified}><p className="workspace-kicker">Fictional publication header</p><h4>Sample Article A</h4><p>Publication date: <strong>May 14, 2026</strong></p><p>The date belongs to this article’s primary header, not a related piece.</p><button type="button" className="research-primary" onClick={() => { setVerified(true); mark(2); }}>Confirm the publication date</button></article>}{verified && <p>Header verified for this practice example.</p>}</>}
        {step === 3 && <><h3>Prepare a reviewed source change</h3><p><code>backend/articleMetadata.json</code><br />Fictional record: <code>Sample_Scholar/sample-article-a.txt</code></p><label className="admin-practice-field" data-tour-focus={!patchReady}>Practice publication date<input type="date" value={date} onChange={event => { setDate(event.target.value); setPatchReady(false); }} /></label><button type="button" className="research-primary" onClick={preparePatch}>Preview practice correction</button>{patchReady && <section className="admin-practice-diff" aria-label="Practice metadata change"><p>Before: <code>{OLD_DATE}</code></p><p>After: <code>{CORRECT_DATE}</code></p><p>Title, source identity and article text remain unchanged. This preview edits no actual file.</p></section>}</>}
        {step === 4 && <><h3>Review before publishing</h3><button type="button" className="research-primary" data-tour-focus={!checks} onClick={() => { setChecks(true); mark(4); }}>Run practice checks</button>{checks && <section className="admin-practice-checks"><h4>Prepared results — simulated</h4><ul><li>Metadata date matches the verified header.</li><li>The change affects only the intended source field.</li><li>Search shows the expected source identity and date.</li></ul><h4>Sample pull request</h4><p><strong>Correct the publication date for Sample Article A</strong></p><p>Cause: stored metadata contained the wrong date. Change: verified date correction. Validation: source header and search result checked.</p><p>In a real release, run the relevant checks and review the actual diff. These prepared results do not establish that real tests passed.</p></section>}</>}
        {step === 5 && <><h3>Confirm the deployed correction</h3><button type="button" className="research-primary" data-tour-focus={!deployed} onClick={() => setDeployed(true)}>Simulate deployment</button>{deployed && <article className="guided-demo-result" data-tour-focus={!releaseVerified}><p className="workspace-kicker">Practice deployment complete — simulated</p><h4>Sample Article A</h4><p>Publication date: May 14, 2026</p><p>In real Article Search, also check the unchanged title/byline and working original article link.</p><button type="button" className="research-primary" onClick={() => { setReleaseVerified(true); mark(5); }}>Confirm the corrected source</button></article>}</>}
        {notice && <p className="admin-practice-notice" role="status">{notice}</p>}
      </section>
    </div> : <section className="guided-demo-return-guide"><h3 ref={heading} tabIndex={-1}>Practice complete</h3><p>The sample report moved from Needs review to In progress to Resolved, with source verification, a reviewed correction and a release check in between.</p><p>For a real report, open Feedback inbox and follow the same sequence. Keep private report material outside public commits and tests. Replay this walkthrough from Admin guide at any time.</p></section>}
    <footer className="research-dialog-actions guided-demo-actions"><button type="button" className="walkthrough-dismiss" onClick={onClose}>{finished ? 'Close practice' : 'Exit practice'}</button><button type="button" className="research-secondary" onClick={restart}><RotateCcw size={14} aria-hidden="true" /> Restart</button>{step > 0 && <button type="button" className="research-secondary" onClick={() => move(step - 1)}>Back</button>}{finished ? <button type="button" className="research-primary" onClick={() => { onClose(); onOpenFeedback?.(); }}>Open real Feedback inbox</button> : <button type="button" className="research-primary" onClick={next}>{step === STEPS.length - 1 && done ? 'Finish practice' : 'Next'} <ArrowRight size={15} aria-hidden="true" /></button>}</footer>
  </ResearchDialog>;
}

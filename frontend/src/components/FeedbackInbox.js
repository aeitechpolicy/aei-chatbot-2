import React, { useEffect, useMemo, useState } from 'react';
import { API_BASE_URL, apiFetch } from '../utils/api';
import { sourceLink } from '../utils/sources';

const STATUS = { new: 'Needs review', in_progress: 'In progress', resolved: 'Resolved' };
function ReportedSource({ source }) {
  const url = sourceLink(source);
  return <div className="feedback-answer">
    <strong>{source.kind === 'web' ? 'Reported web source' : 'Reported article'}</strong>
    <p>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{source.title}</a> : source.title}</p>
    {(source.byline || source.date) && <p className="source-metadata">{[source.byline, source.date].filter(Boolean).join(' · ')}</p>}
    {source.libraryFile && <p className="source-metadata feedback-detail">Library file · {source.libraryFile}</p>}
    {source.excerpt && <details><summary>Reported passage</summary><blockquote>{source.excerpt}</blockquote></details>}
  </div>;
}

function Review({ report, onSave, saving }) {
  const [status, setStatus] = useState(report.review?.status || 'new');
  const [note, setNote] = useState(report.review?.note || '');
  useEffect(() => { setStatus(report.review?.status || 'new'); setNote(report.review?.note || ''); }, [report.review]);
  return <div className="feedback-review-controls">
    <label>Review status<select value={status} onChange={event => setStatus(event.target.value)} disabled={saving}>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label>Admin review note<textarea value={note} maxLength={2000} onChange={event => setNote(event.target.value)} placeholder="Record the check, the change made and the validation result." rows={3} disabled={saving} /></label>
    <button type="button" className="research-secondary" disabled={saving} onClick={() => onSave(report.id, { status, note })}>{saving ? 'Saving review…' : 'Save review'}</button>
  </div>;
}
export default function FeedbackInbox({ onRead }) {
  const [reload, setReload] = useState(0);
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('open');
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(null);
  const [notice, setNotice] = useState('');
  const [copyFallback, setCopyFallback] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    async function load() {
      try {
        const response = await apiFetch(`${API_BASE_URL}/api/feedback`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'The feedback inbox could not be opened.');
        if (!controller.signal.aborted) setReports(data.reports);
      } catch (problem) {
        if (!controller.signal.aborted) setError(problem.message || 'The feedback inbox could not be opened.');
      }
    }
    load();
    return () => controller.abort();
  }, [reload]);

  async function markRead(id){try{const response=await apiFetch(`${API_BASE_URL}/api/feedback/${encodeURIComponent(id)}/read`,{method:'POST'});if(!response.ok)throw new Error();setReports(items=>items.map(item=>item.id===id?{...item,read:true}:item));onRead?.();}catch{setError('The report could not be marked read.');}}
  const visible = useMemo(() => (reports || []).filter(report => {
    const status = report.review?.status || 'new';
    return (filter === 'all' || (filter === 'open' ? status !== 'resolved' : status === filter)) && `${report.category} ${report.detail} ${report.source?.title || ''} ${report.review?.note || ''}`.toLowerCase().includes(query.toLowerCase());
  }), [reports, filter, query]);
  async function saveReview(id, review) {
    setSaving(id); setError(''); setNotice('');
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/feedback/${encodeURIComponent(id)}/review`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(review) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'The review could not be saved.');
      setReports(items => items.map(item => item.id === id ? { ...item, review: data.review, read: true } : item)); onRead?.(); setNotice('Review saved. Source or code corrections must be made separately.');
    } catch (problem) { setError(problem.message); } finally { setSaving(null); }
  }
  async function copyReport(report) {
    const text = [`Report ${report.id}`, `${report.category} — ${report.createdAt}`, `Review: ${STATUS[report.review?.status || 'new']}`, report.detail, report.source ? `${report.source.title}\n${sourceLink(report.source) || ''}\n${report.source.excerpt || ''}` : report.answer, report.review?.note ? `Admin note: ${report.review.note}` : ''].filter(Boolean).join('\n\n');
    try { await navigator.clipboard.writeText(text); setNotice('Reported material copied. Keep private feedback outside public issues and test fixtures.'); setCopyFallback(''); }
    catch { setCopyFallback(text); }
  }
  return <main className="feedback-inbox">
    <div className="feedback-inbox-heading">
      <h2>Feedback inbox</h2>
      <button type="button" className="research-secondary" onClick={() => setReload(value => value + 1)}>Refresh</button>
    </div>
    <p className="feedback-workflow-note">Review a report, record the correction and validation, then mark it resolved. Status changes do not edit the underlying answer or source.</p>
    <div className="feedback-filters"><label>Show reports<select value={filter} onChange={event => setFilter(event.target.value)}><option value="open">Open reports</option><option value="all">All reports</option>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Search feedback<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Reason, article title or review note" /></label></div>
    {notice && <p role="status">{notice}</p>}
    {copyFallback && <label className="feedback-copy-fallback">Copy report text<textarea readOnly value={copyFallback} rows={8} onFocus={event => event.target.select()} /></label>}
    {error && <p role="alert" className="pilot-error">{error}</p>}
    {!error && reports === null && <p role="status">Loading reports…</p>}
    {reports?.length === 0 && <p>No reports have been sent.</p>}
    {reports?.length > 0 && visible.length === 0 && <p>No reports match this filter.</p>}
    {visible.map(report => <article key={report.id} className="feedback-report">
      <h3>{report.category}{!report.read&&<span className="notification-count">New</span>}</h3>
      {!report.read&&<button type="button" className="research-secondary" onClick={()=>markRead(report.id)}>Mark report read</button>}
      <p className="source-metadata">{report.reporterLabel} · <time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleString()}</time> · {STATUS[report.review?.status || 'new']}</p>
      <p className="feedback-detail">{report.detail}</p>
      {report.source ? <ReportedSource source={report.source} /> : <details className="feedback-answer">
        <summary>Reported answer</summary>
        <blockquote>{report.answer}</blockquote>
      </details>}
      <div className="feedback-report-actions"><button type="button" className="research-secondary" onClick={() => copyReport(report)}>Copy report</button></div>
      <Review report={report} onSave={saveReview} saving={saving === report.id} />
    </article>)}
  </main>;
}

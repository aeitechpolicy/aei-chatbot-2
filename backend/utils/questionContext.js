const { queryTerms } = require('./research');
const { namedScholars } = require('./scholarNames');
function resolveQuestion(message, messages = []) {
  const prior = messages.filter(item => item.role === 'user').slice(-6).map(item => item.content.replace(/^(?:Find other AEI perspectives on this question:\s*)+/i,''));
  const referential = /^(?:what about\b|and\b|why\b|how so\b|tell (?:me )?more\b|what else\b)|\b(?:that|those|this|these|they|their|them|it)\b/i;
  const continuation = text => referential.test(text) && !namedScholars(text).length && !/\b(themes?|overview|focus)\b/i.test(text);
  if (!prior.length || !continuation(message)) return { query: message, anchors: [] };
  let start = prior.length - 1;
  while (start > 0 && continuation(prior[start])) start--;
  const root = prior[start];
  return { query: [...prior.slice(start), message].join(' '),
    anchors: queryTerms(root).filter(term => !['affect','effect','impact','mean','say','think','about'].includes(term)).slice(0,6) };
}
function clarificationFor(message, sources, hasContext, {mode='archive',webScope='web'}={}) {
  if (hasContext || /\b(?:define|definition|what is|what are|summari[sz]e)\b/i.test(message)) return null;
  const text=message.trim().replace(/^(?:Find other AEI perspectives on this question:\s*)+/i,'');
  const openEnded=/^(?:tell (?:me )?about|give (?:me )?(?:an? )?(?:overview|background)|help (?:me )?(?:research|understand)|explain)\b/i.test(text);
  const clearQuestion=/^(?:what|how|why|when|where|which|who|should|could|can|does|do|is|are|will|would)\b/i.test(text);
  if(!openEnded&&(clearQuestion||queryTerms(text).length>5||text.split(/\s+/).length>9))return null;
  if(openEnded&&(queryTerms(text).length>6||text.split(/\s+/).length>12))return null;
  const topic=text.replace(/^(?:tell (?:me )?about|give (?:me )?(?:an? )?(?:overview|background)(?: of)?|help (?:me )?(?:research|understand)|explain)\s*/i,'').replace(/[?.!]+$/,'').slice(0,220);
  if(!topic)return null;
  const choices=mode==='compare'?[
    ['Similarities in their approaches',`Compare supported similarities in the selected scholars’ approaches to ${topic}, noting limits in the evidence.`],
    ['Differences in their arguments',`Compare differences in the selected scholars’ arguments about ${topic}.`],
    ['Evidence and policy tradeoffs',`Compare the evidence and policy tradeoffs discussed by the selected scholars about ${topic}.`]
  ]:mode==='web'?[
    ['Background and main ideas',`Summarize ${topic} using ${webScope==='aei'?'additional AEI authors':'external sources and separate AEI library context'}.`],
    ['Policy arguments and tradeoffs',`Explain policy arguments and tradeoffs about ${topic} using ${webScope==='aei'?'additional AEI authors':'external evidence alongside AEI library passages'}.`],
    ['Recent developments',`Find ${topic} developments from the past 30 days. Distinguish recent reporting from historical background.`]
  ]:[
    ['Main ideas in the scholars’ work',`Summarize the main ideas about ${topic} in the selected scholars’ work.`],
    ['Policy arguments and tradeoffs',`Explain the policy arguments and tradeoffs about ${topic} in the selected scholars’ work.`],
    ['Concrete examples and evidence',`Explain concrete examples and evidence about ${topic} in the selected scholars’ work.`]
  ];
  // Use the current search results as concrete directions. No additional model or web call.
  const leads = [...new Set(sources.filter(source => source.fullText !== false)
    .map(source => String(source.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean))].slice(0,3);
  const shortTopic = topic.length > 70 ? topic.slice(0,67).trimEnd() + '…' : topic;
  let options = choices.map(([label,question])=>({label: `${label}: ${shortTopic}`,question}));
  if (mode === 'archive' && leads.length >= 2) {
    options = leads.map(title => ({
      label: title.length > 110 ? title.slice(0,107).trimEnd() + '…' : title,
      question: `What does the publication “${title}” say about ${topic}?`
    }));
    if (options.length < 3) options.push({label:`Main ideas across the matching articles`,
      question:`Summarize the supported main ideas about ${topic} across the matching articles, noting differences and limits.`});
  }
  return {question: mode === 'web' ? `Which angle on ${shortTopic} should the online search cover?`
      : mode === 'compare' ? `Which part of ${shortTopic} should the comparison focus on?`
      : `Which part of ${shortTopic} should the answer cover?`,
    originalQuestion:message,mode,webScope,topic,options,leads};
}

module.exports = { resolveQuestion, clarificationFor };

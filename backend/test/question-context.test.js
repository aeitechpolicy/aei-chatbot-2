const test=require('node:test');const assert=require('node:assert/strict');
const {resolveQuestion,clarificationFor}=require('../utils/questionContext');
const {prepareWebSources,createWebSearch}=require('../utils/webSearch');
test('a contextual question retains its original policy topic across several turns',()=>{
 const messages=[{role:'user',content:'Which barriers slow rural broadband projects?'},{role:'assistant',content:'A saved answer.'}];
 const first=resolveQuestion('What might that mean for remote clinics?',messages);
 assert.match(first.query,/rural broadband projects/);assert.ok(first.anchors.includes('broadband'));
 const next=resolveQuestion('And what tools could help them?',messages.concat({role:'user',content:'What might that mean for remote clinics?'}));
 assert.match(next.query,/rural broadband projects/);assert.match(next.query,/remote clinics/);
 assert.deepEqual(resolveQuestion('What does Clay say about defamation?',messages),{query:'What does Clay say about defamation?',anchors:[]});
});
test('a vague topic can offer actual library leads while a definition request proceeds',()=>{
 const sources=[{title:'AI and work'},{title:'AI regulation'}];
 assert.equal(clarificationFor('AI',sources,false).options.length,3);
 assert.equal(clarificationFor('What is AI?',sources,false),null);
 assert.equal(clarificationFor('AI',sources,true),null);
});
test('AEI-only online mode rejects unrelated lookalike domains even when the provider returns them',()=>{
 const results=['https://www.aei.org/article/','https://ctse.aei.org/article/','https://aei.org.example.com/article/','https://example.com/aei.org/'].map(url=>({url,title:'Example',content:'Source passage.',raw_content:'# Example\nBy John Bailey\n\nA public passage.'}));
 assert.deepEqual(prepareWebSources(results,{scope:'aei'}).map(x=>x.url),results.slice(0,2).map(x=>x.url));
});
test('AEI-only mode sends an explicit domain restriction without asking for provider-generated answers',async t=>{
 const original=global.fetch;t.after(()=>global.fetch=original);let body;
 global.fetch=async(url,options)=>{body=JSON.parse(options.body);return{ok:true,json:async()=>({results:[]})};};
 await createWebSearch('test-only-key')('Policy',{query:'Policy',scope:'aei'});
 assert.deepEqual(body.include_domains,['aei.org']);assert.equal(body.include_answer,false);assert.equal(body.search_depth,'basic');
});

test('open-ended multiword topics offer directions in every research mode while clear questions proceed',()=>{
 for(const mode of ['archive','compare','web']) {
  const reply=clarificationFor('Regional freight policy',[],false,{mode,webScope:'aei'});
  assert.equal(reply.options.length,3);assert.equal(reply.originalQuestion,'Regional freight policy');assert.ok(reply.options.every(option=>option.label&&option.question));
 }
 assert.equal(clarificationFor('What are the tradeoffs of regional freight subsidies?',[],false),null);
});
test('fresh and expanded AEI questions use the same topic query',()=>{
 const {aeiSearchQuery}=require('../utils/webSearch');
 const question='What have other AEI scholars written about regional freight policy?';
 assert.equal(aeiSearchQuery(question),aeiSearchQuery('Find other AEI perspectives on this question: '+question));
 assert.doesNotMatch(aeiSearchQuery(question),/aei|scholar|written|perspective/);
});

test('library clarification uses distinct matching publication titles rather than unrelated topic suggestions',()=>{
 const sources=[{title:'City freight access and loading zones',fullText:true},{title:'Costs of freight delivery windows',fullText:true},{title:'City freight access and loading zones',fullText:true},{title:'An incomplete catalog entry',fullText:false}];
 const reply=clarificationFor('Regional freight policy',sources,false);
 assert.match(reply.question,/Regional freight policy/);assert.equal(reply.options.length,3);
 assert.equal(reply.options[0].label,sources[0].title);assert.equal(reply.options[1].label,sources[1].title);
 assert.ok(reply.options.every(option=>option.question.includes('Regional freight policy')));
 assert.ok(reply.options.every(option=>!option.question.includes('incomplete catalog')));
});
test('comparison and web clarification stay in the topic without claiming online search results',()=>{
 for(const mode of ['compare','web']){
  const reply=clarificationFor('Regional freight policy',[{title:'A matching library article'}],false,{mode,webScope:'aei'});
  assert.ok(reply.options.every(option=>option.label.includes('Regional freight policy')));
  assert.ok(reply.options.every(option=>option.question.includes('Regional freight policy')));
  if(mode==='web')assert.ok(reply.options.every(option=>!option.question.includes('A matching library article')));
 }
});

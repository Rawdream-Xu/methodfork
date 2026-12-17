'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const r=require('../docs/research.js');
const paper={id:'s',title:'A paper',text:'  We compared spatial neighborhoods. We measured engagement. However, only in adults.'};
test('plain start, technical detail and manual transfer with anchors',()=>{
  const a=r.distill({paper}),b=r.distill({paper,anchor:paper.text.indexOf('We measured'),level:'technical'});
  assert.equal(a.route,'location');assert.equal(b.route,'measure');assert.ok(b.detail);assert.equal(a.detail,'');
  assert.equal(a.bridge.selected.start,2);assert.equal(a.extracted.caution.quote,'However, only in adults.');
  assert.match(b.prompt,/We measured/);
  assert.throws(()=>r.distill({paper,anchor:0}));
  assert.equal(r.distill({lang:'zh',topic:'两个方法相反'}).route,'choices');
  assert.match(r.distill({lang:'zh',topic:'有空间数据',focus:'建筑',outcome:'噪声'}).action,/建筑.*噪声/);
  assert.equal(r.distill({paper:{title:'Title'}}).bridge.matched,false);
  assert.equal(r.distill({}).extracted,null);
});
test('word hits require same-sentence topic, preserve offsets and coalesce DOI',()=>{
  const text='😀 A dog runs.  Cats showed no difference at 1.5 years. Birds did not change.';
  const papers=[{id:'x',doi:'10.1000/X',text},{id:'y',DOI:'https://doi.org/10.1000/x',abstractNote:text}];
  const x=r.challenge({claim:'Cats run',terms:['cats'],papers});
  assert.equal(x.screened,2);assert.equal(x.uniqueHits,1);
  const a=x.hits[0];assert.equal(text.slice(a.start,a.end),a.quote);
  assert.match(a.quote,/1\.5 years\./);assert.equal(a.verdict,'review');
  assert.equal(r.challenge({claim:'Dog',papers}).uniqueHits,0);
  assert.equal(r.challenge({claim:'成绩',papers:[{text:'成绩没有改善。'}]}).uniqueHits,1);
  assert.equal(r.challenge({claim:'test',papers:[]}).hits.length,0);
  assert.throws(()=>r.challenge({claim:'test',papers:[paper,paper]}));
});
test('direction screen makes missing, zero and opposite observations visible',()=>{
  const f=require('../examples/research.json');
  const v=r.run(f);
  assert.deepEqual(v.checks[0].opposite,['B']);
  assert.equal(v.checks[0].results[2].status,'missing');
  assert.throws(()=>r.challenge({claim:'x',comparisons:[{label:'a',expected:'negative',results:[{id:'x',value:NaN}]}]}));
  const text=execFileSync(process.execPath,[path.resolve(__dirname,'../bin/methodfork.js'),'research',path.resolve(__dirname,'../examples/research.json')]);
  assert.deepEqual(JSON.parse(text),v);
});
const p=(id,year,title,experts=['u'])=>({id,year,title,experts,doi:'10.0000/'+id});
const train=[p('A',2019,'Spatial design'),p('B',2020,'Spatial observations')];
test('future title changes cannot affect a forecast, shared works excluded from comparison',()=>{
  const arg={expert:'u',cutoff:2020,papers:train};
  const prediction=r.predict(arg);
  const papers=[...train,p('C',2022,'Spatial design',['u','v']),p('D',2023,'Unknown'),p('E',2024,'A trial',['v']),
    {...p('F',2023,'Trial'),doi:'10.0000/A'},p('g',null,'Spatial survey')];
  const res=r.replay({...arg,papers});
  assert.deepEqual(res.forecast,prediction);assert.equal(res.result.rate,0.5);
  assert.deepEqual(res.result.hits,['C']);assert.equal(res.otherPapers.n,1);assert.equal(res.otherPapers.rate,0);
  assert.deepEqual(res.excluded,['F','g']);assert.equal(prediction.prediction,'spatial');
  assert.deepEqual(r.predict({...arg,papers:[...train,p('Z',2026,'Trial with longitudinal measurement')]}),prediction);
});
test('ties, missing dates, too few papers and no later data give no invented score',()=>{
  const tie=[...train,p('C',2018,'Longitudinal design'),p('D',2019,'Temporal effects')];
  assert.equal(r.replay({papers:tie,cutoff:2020}).forecast.abstain,'tie');
  assert.equal(r.predict({papers:train,cutoff:2019}).abstain,'insufficient');
  assert.equal(r.replay({papers:train,cutoff:2020}).result.rate,null);
  assert.throws(()=>r.replay({papers:[],cutoff:2020.1}));
});
test('idea lineage is append-only at the API and requires a reason, source and next check',()=>{
  const entry={at:'2025-07-08',status:'proposed',idea:'Compare groups',reason:'different sizes',evidence:'paper A',test:'match by size'};
  const before=r.journal({entry}).history;
  const v=r.journal({history:before,entry:{...entry,status:'rejected',reason:'no overlap'}});
  assert.equal(before.length,1);assert.equal(v.current.parent,1);assert.equal(v.history.length,2);
  assert.deepEqual(r.journal(JSON.parse(JSON.stringify({history:v.history}))),v);
  assert.throws(()=>r.journal({entry:{...entry,evidence:''}}));
  assert.throws(()=>r.journal({history:before,entry:{...entry,at:'2024-01-01'}}));
  assert.throws(()=>r.journal({entry:{...entry,parent:8}}));
  assert.throws(()=>r.run({action:'constructor'}));
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const e=require('../docs/core.js'),lib=require('../docs/methods.js');
const {capture}=require('../docs/evidence.js');
const {plan,prompt}=require('../docs/design.js'),ex=require('../docs/examples.js');
const {spawnSync}=require('node:child_process');
const path=require('node:path');

for(const [key,pair] of Object.entries(lib)) test(key+' works across both languages and all nine answers',()=>{
  for(const lang of ['en','zh']) {
    const {card,example}=pair[lang];
    assert.deepEqual(e.parse(JSON.stringify(card)),card);
    for(const a of e.answers)for(const b of e.answers){
      const ans=[a,b];
      const got=e.evaluate(card,{...example,answers:ans});
      assert.equal(got.status,ans.includes('no')?'adapt':ans.includes('unknown')?'verify':'try');
      assert.ok(e.brief(got,lang).includes(card.url));
      assert.ok(e.coach(got,lang).includes(example.decision));
      for(const f of got.forks){
        const clone=ans.slice();clone[f.index]=f.to;
        const after=e.evaluate(card,{...example,answers:clone});
        assert.equal(f.status,after.status);
        assert.deepEqual(f.actions,after.actions);
      }
    }
  }
});
const {card,example}=lib.doors.en;
test('strict version, keys, HTTPS, and answer count',()=>{
  for (const changes of [{version:2},{url:'file:///tmp'},{url:'https://a:b@host'},{checks:[]},
    {checks:[card.checks[0],card.checks[0]]},{x:true},{quote:' '},{author:'a\u202eb'}])
    assert.throws(()=>e.validate({...card,...changes}));
  assert.throws(()=>e.evaluate(card,{...example,answers:['yes']}));
  assert.throws(()=>e.evaluate(card,{...example,answers:['ok','yes']}));
  assert.throws(()=>e.parse('{"__proto__":{"bad":1}}'));
  assert.equal({}.bad,undefined);
});
test('source matching checks normalized text, missing evidence stays unknown',()=>{
  assert.equal(e.anchor(card,card.quote.replaceAll(' ','\n  ')),'matched');
  assert.equal(e.anchor(card,'a different claim'),'mismatch');
  assert.equal(e.anchor(card,''),'unchecked');
  assert.ok(!e.brief(e.evaluate(card,{...example,decision:'![x](data:bad) <b>a</b>'})).includes('![x]'));
});
const source='A smaller pilot revealed an onboarding problem.';
const item={title:'Demo',creators:[{creatorType:'author',firstName:'Bo',lastName:'Xu'}],
  abstractNote:source,DOI:'10.1234/TEST',tags:['PRIVATE'],key:'PRIVATE'};
test('Zotero, CSL-JSON and selected document text yield the same citation',()=>{
  const a=capture({data:item},source);
  const b=capture([{title:'Demo',author:[{given:'Bo',family:'Xu'}],DOI:'10.1234/test',abstract:source}],source);
  const c=capture({title:'Demo',authors:['Bo Xu'],doi:'10.1234/test',full_md:'Intro. '+source},source);
  assert.equal(a.url,b.url);assert.equal(b.url,c.url);
  assert.equal(a.author,b.author);assert.equal(b.author,c.author);
  assert.ok(c.locator.endsWith('@ 7'));
  assert.deepEqual(Object.keys(a).sort(),['author','locator','quote','url','work']);
  assert.ok(!JSON.stringify(a).includes('PRIVATE'));
});
test('refuse false quote, ambiguous offset, incomplete parse and empty metadata',()=>{
  for (const r of [null,{...item,abstractNote:source+source},{...item,parse_status:'pending'},
    {...item,abstractNote:undefined},[item,item]])assert.throws(()=>capture(r,source));
  assert.throws(()=>capture(item,'words that never occurred'));
});
test('50/50 perfect discriminator gives one bit and settles after either outcome',()=>{
  const model={version:1,decision:'A or B?',budget:1,hypotheses:[{name:'a',weight:1},{name:'b',weight:1}],tests:[{name:'Readout',yes:[0,100],cost:1}]};
  assert.equal(plan(model).total,1);
  assert.deepEqual(plan({...model,history:[{test:0,yes:true}]}).posterior,[0,1]);
  assert.equal(plan({...model,history:[{test:0,yes:false}]}).first,null);
});
test('no gain, no budget, indistinguishable cases and impossible evidence',()=>{
  const m=structuredClone(ex.research.en);
  m.tests=[{name:'same',cost:1,yes:[0,0,0]}];
  assert.equal(plan(m).first,null);
  assert.equal(plan(m).unresolved.length,3);
  assert.throws(()=>plan({...m,history:[{test:0,yes:true}]}));
  m.tests[0].cost=4;
  assert.equal(plan(m).affordable.length,0);
});
test('guard input scale, state space, duplicates and history',()=>{
  const m=ex.launch.en;
  for (const patch of [{budget:0},{budget:1.5},{history:[{test:0,yes:true},{test:0,yes:false}]},
    {history:[{test:1,yes:true},{test:2,yes:false}]},{tests:m.tests.concat(m.tests)},
    {tests:[{name:'?',yes:[0,1,101],cost:2}]},{tests:[{name:'?',yes:[1,2],cost:1}]},
    {tests:[m.tests[0],m.tests[0]]}])assert.throws(()=>plan({...m,...patch}));
});
test('adaptive example changes the follow-up, reports sensitivity and beats immediate per-cost choice',()=>{
  const r=plan(ex.launch.en);
  assert.equal(r.first,0);assert.equal(r.greedyFirst,1);assert.ok(r.total>r.greedyTotal);
  assert.equal(r.options[0].afterYes,1);assert.equal(r.options[0].afterNo,2);
  assert.equal(r.stress.length,6);assert.ok(r.stress.some(v=>!v.retained));
  assert.ok(prompt('zh',{decision:'question'}).includes('question'));
});
test('planner agrees with exhaustive joint-mass search for both examples and 200 synthetic cases',()=>{
  assert.equal(require('../bench/run.js').run().cases,202);
});
test('CLI works from any directory, stdin has one record, invalid input returns an error',()=>{
  const cli=(args,input)=>spawnSync(process.execPath,[path.resolve(__dirname,'../bin/methodfork.js'),...args],{encoding:'utf8',input,cwd:__dirname});
  assert.equal(cli(['demo','rival','--lang','zh']).status,0);
  assert.equal(cli(['cite','-','--quote',source],JSON.stringify(item)).status,0);
  assert.equal(cli(['plan','launch']).status,0);
  assert.equal(cli(['check','doors','--source','-'],'').status,2);
  assert.ok(cli(['decide','doors','--answers','yes']).status!==0);
});
test('MCP handshake, read-only tools and bad arguments',()=>{
  const messages=[{id:1,method:'initialize',params:{protocolVersion:'2025-11-25'}},
    {method:'notifications/initialized'},{id:2,method:'tools/list'},
    {id:3,method:'tools/call',params:{name:'plan_tests',arguments:{model:ex.launch.en}}},
    {id:4,method:'tools/call',params:{name:'get_method',arguments:{id:'constructor'}}}];
  const r=spawnSync(process.execPath,[path.resolve(__dirname,'../bin/methodfork.js'),'mcp'],{encoding:'utf8',
    input:messages.map(o=>JSON.stringify({jsonrpc:'2.0',...o})).join('\n')+'\n'});
  assert.equal(r.status,0);
  const rows=r.stdout.trim().split('\n').map(s=>JSON.parse(s));
  assert.equal(rows[1].result.tools.length,13);
  assert.ok(rows[1].result.tools.every(x=>x.annotations.readOnlyHint));
  assert.equal(JSON.parse(rows[2].result.content[0].text).first,0);
  assert.equal(rows[3].result.isError,true);
});

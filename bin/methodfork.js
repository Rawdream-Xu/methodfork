#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const {parseArgs} = require('node:util');
const engine = require('../docs/core.js');
const library = require('../docs/methods.js');
const evidence = require('../docs/evidence.js');
const help = [
  'methodfork · Node 20+ · no installation or API key',
  '  list [--lang zh]',
  '  show <id|method.json>',
  '  cite <record.json|-> --quote "exact words" [--locator "page 3"]',
  '  check <id|method.json> [--source original.txt]',
  '  decide <id|method.json> --decision "..." --answers yes,unknown [--limit "..."] [--format md|json|prompt]',
  '  demo <id> [--lang zh] [--format md|json|prompt]',
  '  distill [--lang zh]',
  '  scenario <launch|research> [--lang zh]',
  '  plan <launch|research|plan.json|-> [--lang zh]',
  '  plan-prompt [--decision "..."] [--lang zh]',
  '  research <input.json|->   action = distill | challenge | predict | replay | journal',
  '  mcp',
  'Examples use manual, doors, rival or slice. Use - for a single JSON stdin record.'
].join('\n');

function read(name) {
  if (!name) throw Error('Specify a file or - for stdin.');
  if (name !== '-' && fs.statSync(name).size>1600000) throw Error('Supply a shorter excerpt.');
  const body=fs.readFileSync(name==='-'?0:name,'utf8').replace(/^\uFEFF/,'');
  if (body.length>500000) throw Error('Supply a shorter excerpt.');
  return body;
}
function print(v) { console.log(typeof v==='string'?v:JSON.stringify(v,null,2)); }

function main() {
  const options=Object.fromEntries(['lang','source','decision','answers','limit','format','quote','locator'].map(n=>[n,{type:'string'}]));
  const {positionals:p,values:v}=parseArgs({allowPositionals:true,options:{...options,help:{type:'boolean',short:'h'}}});
  const [cmd,id]=p;
  if (!cmd || v.help || cmd==='help') return print(help);
  const lang=v.lang??'en';
  if (!['en','zh'].includes(lang)) throw Error('Use --lang en or zh.');
  if (cmd==='mcp') return require('./mcp.js').serve();
  if (cmd==='research') return print(require('../docs/research.js').run(JSON.parse(read(id))));
  if (cmd==='list') return print(Object.entries(library).map(([id,m])=>({id,title:m[lang].card.title,author:m[lang].card.author})));
  if (cmd==='distill') return print(engine.distill(lang));
  const design=require('../docs/design.js'), examples=require('../docs/examples.js');
  if(cmd==='plan-prompt')return print(design.prompt(lang,{decision:v.decision??''}));
  if((cmd==='plan'||cmd==='scenario')&&id){
    const data=Object.hasOwn(examples,id)?examples[id][lang]:JSON.parse(read(id));
    return print(cmd==='plan'?design.plan(data):design.validate(data));
  }
  if (!id || p.length!==2) throw Error(help);
  if (cmd==='cite') return print(evidence.capture(JSON.parse(read(id)),v.quote,v.locator));
  if (!['demo','show','decide','check'].includes(cmd)) throw Error(help);
  const pkg=Object.hasOwn(library,id) ? library[id][lang] : null;
  if (cmd==='demo' && !pkg) throw Error('Choose a built-in method.');
  const method=pkg?engine.validate(pkg.card):engine.parse(read(id));
  if(cmd==='show') return print(method);
  if(cmd==='check') {
    if (id==='-' && v.source==='-') throw Error('Cannot read two stdin streams.');
    const source=v.source ? read(v.source) : undefined;
    const quote=engine.anchor(method,source);
    print({structure:'valid',quote});
    if (v.source && quote!=='matched') process.exitCode=2;
    return;
  }
  const input=cmd==='demo'?pkg.example:{decision:v.decision,limit:v.limit??'',answers:(v.answers??'').split(',').map(s=>s.trim())};
  const result=engine.evaluate(method,input);
  if(v.format==='json') return print(result);
  if(v.format==='prompt') return print(engine.coach(result,lang));
  if(v.format && v.format!=='md') throw Error('Use --format md, json or prompt.');
  return print(engine.brief(result,lang).trimEnd());
}
try { main(); } catch (e) { console.error(e.message); process.exitCode=1; }

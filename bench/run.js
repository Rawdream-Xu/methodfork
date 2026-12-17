'use strict';
/* Independent exhaustive decision tree, using joint leaf masses rather than
 * the planner's normalized posterior recurrence. No caching or pruning by score.
 */
const assert=require('node:assert/strict');
const {plan}=require('../docs/design.js');
const examples=require('../docs/examples.js');

function leafMass(masses) {
  const total=masses.reduce((a,b)=>a+b,0);
  if(!total) return 0;
  return masses.reduce((loss,m)=>m ? loss+m*Math.log2(total/m) : loss,0);
}
function brute(masses, tests, money) {
  let best=leafMass(masses);
  for(const t of tests){
    if(t.cost>money) continue;
    const other=tests.filter(x=>x!==t);
    const yes=masses.map((m,i)=>m*t.yes[i]/100);
    const no=masses.map((m,i)=>m*(100-t.yes[i])/100);
    const loss=brute(yes,other,money-t.cost)+brute(no,other,money-t.cost);
    best=Math.min(best,loss);
  }
  return best;
}
function compare(m) {
  const observed=plan(m);
  const used=new Set(m.history.map(o=>o.test));
  const remaining=m.tests.filter((t,i)=>!used.has(i));
  const prior=m.hypotheses.map((h,i)=>m.history.reduce((w,o)=>{
    const p=m.tests[o.test].yes[i];
    return w*(o.yes?p:100-p)/100;
  },h.weight));
  const total=prior.reduce((a,b)=>a+b,0);
  const budget=m.budget-m.history.reduce((a,o)=>a+m.tests[o.test].cost,0);
  const bestLoss=brute(prior,remaining,budget);
  const optimum=(leafMass(prior)-bestLoss)/total;
  for (const [i,x] of observed.posterior.entries()) assert.ok(Math.abs(x-prior[i]/total)<1e-10);
  const diff=Math.abs(optimum-observed.total);
  assert.ok(diff<1e-9,'Value diverged from exhaustive search');
  if(observed.first!==null) {
    const t=m.tests[observed.first];
    assert.ok(remaining.includes(t)&&t.cost<=budget);
    const next=remaining.filter(x=>x!==t);
    const firstLoss=[true,false].reduce((s,y)=>s+brute(prior.map((w,i)=>
      w*(y?t.yes[i]:100-t.yes[i])/100),next,budget-t.cost),0);
    assert.ok(Math.abs(firstLoss-bestLoss)/total<1e-9,'First test is suboptimal');
  }
  assert.ok(observed.total>=observed.greedyTotal-1e-9);
  return {diff,gap:observed.total-observed.greedyTotal};
}
function run() {
  const seed=1729;
  let state=seed;
  const random=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*n);};
  const results=[];
  for(const example of Object.values(examples)) results.push(compare(example.en));
  for(let rep=0;rep<200;rep++){
    const n=2+random(5),m=2+random(4),budget=2+random(4);
    const hypotheses=Array.from({length:n},(_,i)=>({name:'H'+i,weight:1+random(20)}));
    const tests=Array.from({length:m},(_,i)=>({name:'T'+i,cost:1+random(3),yes:hypotheses.map(()=>1+random(99))}));
    const history=rep%2&&tests[0].cost<=budget?[{test:0,yes:Boolean(random(2))}]:[];
    results.push(compare({version:1,decision:'Synthetic '+rep,budget,hypotheses,tests,history}));
  }
  return {seed,cases:results.length,maxAbsoluteErrorBits:Math.max(...results.map(x=>x.diff)),
    adaptiveBetterThanGreedyAbove1e_9:results.filter(x=>x.gap>1e-9).length,
    tiedWithin1e_9:results.filter(x=>Math.abs(x.gap)<=1e-9).length,
    scope:'Synthetic numerical verification only. No inference about real-world decisions.'};
}
if(require.main===module) console.log(JSON.stringify(run(),null,2));
module.exports={run,compare};

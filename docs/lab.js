/* The experimental planner shares its math and model format with MCP and CLI. */
(function(){
  'use strict';
  const D=window.MethodForkDesign,examples=window.MethodForkExamples;
  let editing=false,key='launch',active=parts[1]==='lab',model,previous;
  const s=(en,zh)=>lang==='zh'?zh:en;
  const label=(k,en,zh)=>{ $(k).textContent=s(en,zh); };
  const pct=v=>(v*100).toFixed(1)+'%';
  const bits=v=>v.toFixed(3)+' '+s('bits','比特');
  const btn=(text,cb,cls)=>{ const b=node('button',text,cls); b.onclick=cb; return b; };
  const hname=i=>'H'+(i+1);
  const testName=i=>'T'+(i+1);
  function exampleOf(k){return structuredClone(examples[k][lang]);}
  model=exampleOf(key);
  function confirmReset(){return !(editing||model.history.length)||confirm(s('Replace this scenario? Export it first to preserve your changes.','要替换当前场景吗？如需保留请先导出。'));}
  function change(){editing=true; key=''; render();}
  function presets(){
    for(const k of Object.keys(examples)){
      $(k+'Preset').setAttribute('aria-pressed',String(k===key));
      $(k+'Preset').onclick=()=>{
        if(!confirmReset())return;
        key=k; editing=false; model=exampleOf(k); render();
      };
    }
    label('fiction',editing?'User assumptions':'Simulated data',editing?'自定假设':'模拟数据');
  }
  function render(){
    $('lab').hidden=!active;
    $('workspace').hidden=active;
    $('labPage').setAttribute('aria-pressed',String(active));
    $('methodsPage').setAttribute('aria-pressed',String(!active));
    label('labPage','Test planner','验证规划');
    label('methodsPage','Method library','方法库');
    $('link').hidden=active||id==='custom';
    $('download').hidden=$('import').hidden=active;
    if(!active)return;
    $('labHeading').replaceChildren(s('What should you ','应该'),node('em',s('test first?','先验证什么？')));
    label('labIntro','Give competing explanations a budget. See which test buys the most information over the entire plan, then try either outcome.','用有限预算区分几种可能的解释。比较整套计划的预期信息增益，试试不同结果怎样改变下一步。');
    label('launchPreset','Launch example','开源项目示例');
    label('researchPreset','Research example','研究示例');
    label('generate','Draft with your AI','用 AI 起草');
    label('loadDesign','Import / edit JSON','导入或编辑 JSON');
    label('exportDesign','Save plan ↓','保存计划 ↓');
    label('labQuestionLabel','Question','问题');
    label('modelTitle','Your model','你的假设');
    label('matrixNote','Use disjoint samples and consistent cost units. Follow-up actions assume independent tests given each explanation. Clear observations before editing.','各测试使用独立样本，成本单位一致。推算假设给定解释后各测试相互独立。修改模型前先撤销记录。');
    $('labQuestion').value=model.decision;
    $('labQuestion').disabled=!!model.history.length;
    presets();
    matrix();
    updatePlan();
    const info=$('assumptions');
    $('modelInfo').querySelector('summary').textContent=s('How the calculation works and when to stop','计算依据与适用边界');
    info.replaceChildren(
      node('p',s('Treat the hypotheses as mutually exclusive and collectively exhaustive, such as alternative dominant causes. If several can coexist, define combinations or change the question. A missing explanation can make the model overconfident.','把解释定义为互斥且覆盖可能情况的候选，例如几种主要原因。若它们可以共存，先定义组合或改写问题。遗漏原因会让模型过度自信。')),
      node('p',s('Enter relative prior weights and P(Yes | hypothesis) in percent. Values in examples are invented. Probabilities describe a scenario, not observed facts. Separate tests must not reuse the same evidence. If a result is unknown, leave it unrecorded.','输入相对先验权重与给定各解释时测试为「是」的概率，单位为百分数。示例数字均为虚构假设。不同测试不要重复利用同一证据。结果不明时请勿记录。')),
      node('p',s('We normalize weights, update with Bayes’ rule and search all affordable sequences of single-use binary tests. We minimize expected final Shannon entropy in bits. Ties favor larger immediate information gain, then lower cost and input order. The comparison greedily maximizes immediate gain per cost at each step.','权重归一化后按贝叶斯公式更新，动态规划遍历预算内一次性二元测试的后续选择，使预期最终香农熵最小。并列时先看即时增益，再看低成本和输入顺序。贪心对照每一步都只追求即时增益与成本之比最大。')),
      node('p',s('The stability check halves and doubles each prior separately while holding all likelihoods fixed. This is a sensitivity check, not a confidence level. Information is only one goal. Review safety, feasibility, impact and costs separately.','稳定性检查依次将每个先验权重减半和加倍，固定所有条件概率。这只能检查部分敏感性，不能解释为置信度。信息量也无法替代对安全性、可行性和实际收益的评估。'))
    );
    const a=node('a',s('Further reading on sequential Bayesian design ↗','序贯贝叶斯设计参考资料 ↗'));
    a.href='https://proceedings.mlr.press/v139/foster21a.html'; a.target='_blank'; a.rel='noopener noreferrer'; info.append(a);
  }
  function input(name,v,fn,range,multi=false){
    const el=node(multi?'textarea':'input');
    el.setAttribute('aria-label',name);
    el.disabled=!!model.history.length;
    if(range){
      el.type='number'; el.min=range[0]; el.max=range[1]; el.step=range[2]||1;
    }else{el.maxLength=multi?180:90; if(multi)el.rows=2;}
    el.value=v;
    el.oninput=()=>{fn(range?el.valueAsNumber:el.value); editing=true;key='';presets();updatePlan();};
    return el;
  }
  function matrix(){
    const m=$('matrix'),hs=model.hypotheses,ts=model.tests;
    const bar=node('div',null,'bar'),l=s('Total budget · units','总预算 · 成本单位');
    bar.append(node('label',l),input(l,model.budget,x=>model.budget=x,[1,100]));
    m.replaceChildren(bar);
    function section(title,cb,disabled){
      const div=node('div',null,'section row'),add=btn(s('＋ Add','＋ 添加'),cb);
      add.disabled=disabled||!!model.history.length;
      div.append(node('b',title),add);m.append(div);
    }
    function remove(disabled,cb,n){
      const el=btn('×',cb,'remove');el.setAttribute('aria-label',s('Remove ','移除 ')+n);
      el.disabled=disabled||!!model.history.length;return el;
    }
    section(s('Explanations · prior weight','竞争解释 · 先验权重'),()=>{
      hs.push({name:s('Alternative ','备选 ')+(hs.length+1),weight:1});ts.forEach(t=>t.yes.push(50));change();
    },hs.length>=6);
    hs.forEach((h,i)=>{
      const r=node('div',null,'hrow'),code=hname(i);
      r.append(node('span',code,'code'),input(code,h.name,x=>h.name=x),
        input(code+s(' weight',' 权重'),h.weight,x=>h.weight=x,[0.001,100,'any']),
        remove(hs.length<=2,()=>{hs.splice(i,1);ts.forEach(t=>t.yes.splice(i,1));change();},code));
      m.append(r);
    });
    section(s('Tests · probability of Yes (%)','测试 · 得到「是」的概率 (%)'),()=>{
      ts.push({name:s('New test ','新测试 ')+(ts.length+1)+'?',cost:1,yes:hs.map(()=>50)});change();
    },ts.length>=7);
    m.append(node('p',s('If H1 were true, how often would this test return Yes? Repeat for each explanation.','假如 H1 成立，测试有多大概率回答「是」？依次填入每种解释下的概率。'),'unit'));
    ts.forEach((t,j)=>{
      const pane=node('div',null,'testBox'),header=node('div',null,'hrow'),code=testName(j);
      header.append(node('span',code,'code'),input(code,t.name,x=>t.name=x,null,true),
        remove(ts.length<=1,()=>{ts.splice(j,1);change();},code));
      const fields=node('div',null,'preds');
      const cost=node('label',s('Cost','成本'));
      cost.append(input(code+' '+cost.textContent,t.cost,x=>t.cost=x,[1,100])); fields.append(cost);
      t.yes.forEach((v,i)=>{
        const f=node('label',hname(i)+' %');f.append(input(code+' '+hname(i)+' %',v,x=>t.yes[i]=x,[0,100,'any']));fields.append(f);
      });
      pane.append(header,fields);m.append(pane);
    });
  }
  function updatePlan(){
    const tree=$('tree');
    tree.replaceChildren();
    const msg=$('feedback');
    msg.textContent='';
    let plan;
    try{ plan=D.plan(model); } catch(e){
      msg.textContent=e.message;
      tree.append(node('h2',s('Check the inputs','请核对输入')),node('p',e.message));return;
    }
    const name=i=>i==null?s('Stop here','本轮停止'):testName(i)+' · '+model.tests[i].name;
    const title=node('div',null,'row');
    title.append(node('span',s('NEXT TEST','下一项验证'),'badge'),
      node('span',s('Budget left ','预算剩余 ')+plan.left+' / '+model.budget,'sub'));
    tree.append(title,node('h2',name(plan.first)));
    if(plan.first!==null){
      const pick=plan.options[0];
      tree.append(node('p',s('Cost ','成本 ')+pick.cost+s(' · Choose an outcome to simulate the next step.',' · 选择一个结果模拟下一步。'),'text'));
      const row=node('div',null,'outcomes');
      for(const yes of [true,false]){
        const jump=btn('',()=>{
          model.history.push({test:pick.test,yes});
          render(); $('tree').scrollIntoView({block:'start'});
        },'path');
        jump.append(node('strong',t(yes?'yes':'no')+' · '+pct(yes?pick.pYes:1-pick.pYes)),
          node('span',name(yes?pick.afterYes:pick.afterNo)),node('small',s('Try outcome →','模拟此结果 →')));
        row.append(jump);
      }
      tree.append(row);
    } else tree.append(node('p',plan.affordable.length?s('No informative test remains within budget.','预算内没有能继续区分解释的测试。'):s('No remaining test fits this budget.','当前预算不足以再做一项剩余测试。'),'text'));
    if(model.history.length){
      const log=node('p',model.history.map(o=>testName(o.test)+' = '+t(o.yes?'yes':'no')).join(' → '),'text');
      const controls=node('div',null,'row');
      controls.append(btn(s('Undo last','撤销上一步'),()=>{model.history.pop();render();},'small'),
        btn(s('Reset results','清空结果'),()=>{model.history=[];render();},'small'));
      tree.append(log,controls);
    }
    tree.append(node('h3',s('Current probabilities','当前模型概率'),'strip'));
    plan.posterior.forEach((v,i)=>{
      const row=node('div',null,'row');
      row.append(node('span',hname(i)+' · '+model.hypotheses[i].name),node('b',pct(v)));
      const bar=node('progress',null,'progress');bar.max=1;bar.value=v;bar.setAttribute('aria-label',model.hypotheses[i].name);
      tree.append(row,bar);
    });
    if(plan.unresolved.length)tree.append(node('p',s('No affordable test separates ','现有预算内无法区分 ')+plan.unresolved.map(([i,j])=>hname(i)+' / '+hname(j)).join(', '),'risk'));
    if(plan.first!==null){
      tree.append(node('h3',s('Expected information gain','预期信息增益'),'strip'));
      for(const [k,v] of [[s('Adaptive plan','动态规划')+' · '+testName(plan.first),plan.total],
        [s('Greedy plan','贪心对照')+' · '+testName(plan.greedyFirst),plan.greedyTotal]]){
        const line=node('div',null,'row');line.append(node('span',k),node('b',bits(v)));tree.append(line);
      }
      if(plan.tied.length>1)tree.append(node('p',s('Equally good first choices: ','并列的首选测试有 ')+plan.tied.map(testName).join(', '),'text'));
      const changed=plan.stress.filter(x=>!x.retained);
      tree.append(node('p',changed.length+' / '+plan.stress.length+s(' prior changes displace this first choice.',' 种先验变化会改变首选。'),changed.length?'risk':'text'));
      const detail=node('details');
      detail.append(node('summary',s('Compare plans and sensitivity','对比各路线与敏感性')));
      for(const x of plan.options)detail.append(node('p',testName(x.test)+' · '+s('now ','单步 ')+bits(x.gain)+s(' · full plan ',' · 整套 ')+bits(x.total)));
      for(const x of changed)detail.append(node('p',hname(x.hypothesis)+' × '+x.factor+' → '+testName(x.first)));
      tree.append(detail);
    }
    tree.append(node('p',s('Illustrative model. Assumes one main cause and independent observations given that cause.','情景推算，假设只有一个主因且给定该原因后各次观察独立。'),'fine'));
  }
  $('labQuestion').oninput=()=>{model.decision=$('labQuestion').value;key=''; editing=true;presets();updatePlan();};
  $('labPage').onclick=()=>{active=true;render();};
  $('methodsPage').onclick=()=>{active=false;render();};
  document.querySelector('.brand').onclick=e=>{e.preventDefault();active=false;render();};
  $('create').addEventListener('click',()=>{active=false;render();});
  $('language').addEventListener('click',()=>{
    if(key){ const history=model.history;model=exampleOf(key);model.history=history; }
    render();
  });
  $('generate').onclick=()=>{
    const ctx=userCase?{decision:$('decision').value,limit:$('limit').value,method:current()}:{decision:model.decision};
    modal(s('Draft a plan with your AI','用自己的 AI 起草验证计划'),[
      s('Review and copy the prompt into your preferred model. Replace the example with your question. Paste its JSON in Import / edit. Review every probability before using it.','检查提示词后复制到自己选择的模型中，替换为自己的问题。把生成的 JSON 贴回导入窗口，逐一检查概率。')],D.prompt(lang,ctx));
  };
  $('exportDesign').onclick=()=>{
    try{download('methodfork-plan.json',JSON.stringify(D.validate(model),null,2)+'\n');}catch(e){toast(e.message);}
  };
  $('loadDesign').onclick=()=>{
    label('jsonHeading','Edit plan JSON','编辑验证计划 JSON');
    label('jsonTip','Use this template or paste the full JSON from a saved plan. Importing replaces this scenario.','可以用此模板，或粘贴完整的计划 JSON。导入后会替换当前场景。');
    label('acceptDesign','Use this plan','使用此计划');label('copyDesign','Copy JSON','复制 JSON');
    $('designText').value=JSON.stringify(model,null,2);
    $('loadError').textContent='';
    $('planJSON').showModal();
  };
  $('copyDesign').onclick=()=>copyText($('designText').value);
  $('acceptDesign').onclick=()=>{
    try {
      const draft=D.validate(JSON.parse($('designText').value));D.plan(draft);
      model=draft; $('planJSON').close();change();
    }catch(e){$('loadError').textContent=e.message;}
  };
  render();
})();

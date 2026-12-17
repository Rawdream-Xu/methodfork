(()=>{
'use strict';
const $=id=>document.getElementById(id),mf=window.MFResearch;
if(/^#(zh|en)\/(manual|doors|rival|slice|lab)(?:$|\/)/.test(location.hash)){
  location.replace('studio.html'+location.hash);return;
}
let lang=location.hash.startsWith('#zh')?'zh':location.hash.startsWith('#en')?'en':navigator.language.startsWith('zh')?'zh':'en';
const t=(z,e)=>lang==='zh'?z:e;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const doi=(d,title)=>/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(d)?'<a target="_blank" rel="noopener noreferrer" href="https://doi.org/'+esc(d)+'">'+esc(title)+' ↗</a>':esc(title);
const btn=(id,label,cls='')=>'<button type="button" class="'+cls+'" id="'+id+'">'+esc(label)+'</button>';
const fold=(label,content,id='')=>'<details'+(id?' id="'+id+'"':'')+'><summary>'+label+'</summary>'+content+'</details>';
const field=(k,label,ph='',n=600,v='')=>'<label for="'+k+'">'+label+'</label><input id="'+k+'" maxlength="'+n+'" placeholder="'+esc(ph)+'" value="'+esc(v)+'">';
const area=(k,label,ph='',n=40000,v='')=>'<label for="'+k+'">'+label+'</label><textarea id="'+k+'" rows="3" maxlength="'+n+'" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>';
const select=(id,options,val)=>'<select id="'+id+'">'+Object.entries(options).map(([k,v])=>'<option value="'+k+'"'+(val===k?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
const pick=(k,key='value')=>$(k)?.[key]||'';
const csv=xs=>xs.split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean);
let draft={topic:'',route:'auto',level:'plain',text:'',focus:'',outcome:'',title:''},card=null,library=[],history=[],revealed=null;
const paperPick=()=>{
  if(!library.some(p=>p.text))return '';
  const opts=Object.fromEntries(library.map((p,i)=>[String(i+1),String(p.title||p.id).slice(0,110)]).filter(([key])=>library[key-1].text));
  return '<label for="usepaper">'+t('从已导入的论文里选一篇','Choose a paper from your collection')+'</label>'+select('usepaper',{'0':t('选一篇有摘要的论文','Select a paper with text'),...opts},'0');
};
const examples=()=>({
 choices:t('两个方法结果相反','Two methods disagree'),
 mix:t('总体有差别，分组后却看不出','A difference vanishes in subgroups'),
 measure:t('我还没有数据','I have no data yet'),
 location:t('两件事总在一起出现','Two things happen together')
});
const levels=()=>({plain:t('用大白话','Plain language'),practice:t('带我做一遍','Walk me through it'),technical:t('看研究设计','Study design')});
const states=()=>({proposed:t('提出','Proposed'),challenged:t('遇到反例','Challenged'),revised:t('修改','Revised'),parked:t('暂缓','Paused'),rejected:t('放弃','Dropped'),tested:t('已经检验','Tested')});
const motifs=()=>({spatial:t('空间位置','Spatial organisation'),scale:t('跨样本或人群比较','Breadth of coverage'),resolution:t('拆分群体和异质性','Subgroups and heterogeneity'),time:t('时间变化','Change over time'),measurement:t('测量与复核','Measurement'),intervention:t('干预','Intervention')});
function top(){
  document.documentElement.lang=lang;
  document.title=t('MethodFork · 从论文找到下一步','MethodFork · From papers to your next question');
  $('language').textContent=t('English','中文');
  document.querySelector('.brand').href='#'+lang+'/start';
  document.querySelector('.brand').onclick=e=>{e.preventDefault();snapshot();start();};
  $('studio').textContent=t('更多工具','More tools');
  $('studio').href='studio.html#'+lang+'/manual';
  $('local').textContent=t('内容只在当前页面处理。离开前请导出需要保留的记录。','Runs locally in this tab. Export your notes before leaving.');
  $('notice').textContent='';
}
const sketch='<svg class="fork" viewBox="0 0 140 119" fill="none" aria-hidden="true"><g stroke="#b7c9fa" stroke-width="2"><path d="M4 76H134M4 40H134M38 6V111M79 6V111M120 6V111" stroke-dasharray="2 5"/></g><path d="M18 97V68Q18 40 47 40H79Q119 40 119 12M18 76H82Q117 76 117 104" stroke="#2548cf" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="76" r="8" fill="#fff" stroke="#2548cf" stroke-width="4"/><circle cx="119" cy="13" r="10" fill="#c5ff80" stroke="#2548cf" stroke-width="3"/><circle cx="117" cy="104" r="9" fill="#fff" stroke="#2548cf" stroke-width="3"/></svg>';
function levelPick(){return '<div class="line"><label for="level">'+t('想怎么听','Explain it')+'</label>'+select('level',levels(),draft.level)+'</div>';}
function snapshot(){
  if($('topic'))for(const k of ['topic','text','title','level'])draft[k]=pick(k);
  if($('focus'))for(const k of ['focus','outcome','level'])draft[k]=pick(k);
}
function start(){
  card=null;top();
  $('page').innerHTML='<div class="intro">'+sketch+'<div class="eyebrow">'+t('从论文到自己的课题','From a paper to your project')+'</div><h1>'+t('下一步，可以研究什么？','What could you try next?')+'</h1><p>'+t('写个现象，或选一句像你遇到的困惑。我们一起看看研究者是怎么处理的。','Jot down an observation or choose a starting point. Borrow one move from a published paper.')+'</p></div>'+
  '<section class="sheet"><label for="topic">'+t('你最近在琢磨什么？','What are you working on?')+'</label><textarea id="topic" rows="2" maxlength="600" placeholder="'+t('比如，学生说听懂了，换道题却不会做。','My students feel confident, but struggle with a new problem.')+'">'+esc(draft.topic)+'</textarea>'+
  fold(t('有论文？可以贴一段原文','Have a paper? Paste a passage'),paperPick()+field('title',t('论文名或出处，可不填','Title or source, optional'),'',800,draft.title)+area('text',t('摘要或原文','Abstract or passage'),t('只粘贴你可以使用的内容','Use material you can share'),40000,draft.text)+'<p class="small">'+t('会标出可能的研究方法和限制。原文留在本页。','We flag possible methods and caveats locally.')+'</p>','paste')+
  '<div class="bar">'+levelPick()+btn('go',t('帮我找个切入点 →','Find a starting point →'),'primary')+'</div></section>'+
  '<section class="choices"><h3>'+t('不知道怎么说？直接选一个','Not sure what to ask? Pick one')+'</h3><div class="line">'+Object.entries(examples()).map(([k,v])=>btn('ex-'+k,v)).join('')+'</div></section>'+
  fold(t('继续之前的想法或导入论文','Continue an idea or bring papers'),'<p class="small">'+t('支持本页导出的想法 JSON、论文 JSON 数组或 Zotero 导出的 CSL JSON。','Use idea JSON exported here, a paper array or Zotero CSL JSON.')+'</p><input aria-label="JSON" type="file" id="import" accept=".json">'+(history.length?btn('continue',t('查看本次记录','View this session')):'')+'<p id="filemsg" class="small"></p>','imports');
  if(draft.text||library.length)$('paste').open=true;
  if(library.length){$('imports').open=true;$('filemsg').textContent=t('已加载论文 ','Papers loaded · ')+library.length;}
  for(const k of ['topic','text','title'])$(k).oninput=()=>{draft.route='auto';draft.anchor=undefined;draft.focus='';draft.outcome='';};
}
function paperBridge(){
  const b=card.bridge;if(!b?.sentences.length)return '';
  const opts=Object.fromEntries(b.sentences.map(a=>[a.start,a.quote.slice(0,100)]));
  return '<div class="note"><b>'+t('从你贴的论文里借哪一步？','Which move can you borrow?')+'</b>'+
    (b.selected?'<blockquote>'+esc(b.selected.quote)+'</blockquote>':'')+'<p>'+esc(b.link)+'</p>'+
    fold(t('换一句原文试试','Try a different sentence'),'<label for="anchor">'+t('选择原文中的一句，最多列出 120 句','Select a sentence, up to 120 shown')+'</label>'+select('anchor',opts,String(b.selected?.start??''))+'<div class="bar">'+btn('borrow',t('从这句找思路','Use this sentence'))+'</div>')+'</div>';
}
function extracted(p){
  if(!p)return '';
  const labels={question:t('研究问题','Question'),method:t('作者怎么做','Method'),finding:t('观察到什么','Observation'),caution:t('可能的限制','Potential caveat')};
  const rows=Object.entries(labels).filter(([k])=>p[k]).map(([k,v])=>'<b>'+v+'</b><blockquote>'+esc(p[k].quote)+'</blockquote>').join('');
  return '<div class="source"><h3>'+t('你提供的原文','Your passage')+' · '+esc(p.title||p.id)+'</h3><p class="small">'+t('按句子里的用词初筛，请对照上下文。','Cue words only. Check the surrounding text.')+'</p>'+(rows||t('没找到明确线索。试贴含方法和结果的段落。','No clear cue. Try a methods or results paragraph.'))+'</div>';
}
function build(){
  snapshot();
  if(!draft.topic.trim()&&!draft.text.trim()&&!draft.title.trim())draft.topic=t('学生说听懂了，换道题却不会做。','Students feel confident but struggle with a new problem.');
  card=mf.distill({...draft,topic:draft.topic.trim()||draft.title.slice(0,600)||t('这篇论文的结果','The finding in this paper'),lang,paper:draft.text||draft.title?{text:draft.text,title:draft.title}:null});
  show();
}
function transfer(){
  const hints={
    measure:[t('容易看到的迹象','Proxy'),t('真正关心的结果','Direct outcome')],
    choices:[t('两种方法共用的对象','Shared cases'),t('要比较的结果','Outcome')],
    mix:[t('可能影响结果的分组因素','Grouping variable'),t('要比较的结果','Outcome')],
    location:[t('作为起点的人或物','Starting location or object'),t('附近要观察的变化','Outcome nearby')]
  }[card.route];
  return '<label for="route">'+t('换一种思路','Try another approach')+'</label>'+select('route',examples(),card.route)+field('focus',hints[0],'',120,draft.focus)+field('outcome',hints[1],'',120,draft.outcome)+
  '<div class="bar">'+levelPick()+btn('refine',t('按我的情况改写','Adapt to my project'))+'</div>'+
  '<p class="small">'+t('要让 AI 深读原文？复制下面的提问到你信任的助手。会包含输入的内容。','For a deeper reading, take this prompt to a trusted assistant. It includes your inputs.')+'</p><textarea rows="4" aria-label="Prompt" readonly>'+esc(card.prompt)+'</textarea>';
}
function show(){
  top();
  $('page').innerHTML='<div class="bar">'+btn('back',t('← 换个困惑','← Change topic'),'plain')+btn('save',history.length?t('记下变化','Log a change'):t('记下这个想法','Keep this idea'))+'</div>'+
  '<article class="sheet"><div class="tag">'+esc(card.topic)+'</div><h2 tabindex="-1" id="q">'+esc(card.question)+'</h2>'+
  '<div class="lead"><h3>'+t('先做这一步','Try this first')+'</h3><p>'+esc(card.action)+'</p></div>'+
  '<b>'+t('什么情况会让你改主意？','What would change your mind?')+'</b><p>'+esc(card.stop)+'</p>'+
  (card.detail?'<p class="note">'+esc(card.detail)+'</p>':'')+
  paperBridge()+'<div class="source"><h3>'+t('借鉴哪篇论文？','Where did this come from?')+'</h3><p>'+esc(card.source.move)+'</p>'+doi(card.source.doi,card.source.author)+'<p class="small">'+t('上面给你的建议是方法迁移，适用性还需你验证。','This application is a suggestion. Check whether it carries over.')+'</p></div>'+
  (card.extracted?fold(t('再看原文中的方法、结果和局限','Inspect paper cues'),extracted(card.extracted)):'')+fold(t('用我自己的对象和指标改写','Adapt this to my own measures'),transfer(),'adapt')+'</article>'+
  '<div class="choices"><h3>'+t('想继续看看吗？','Explore further')+'</h3>'+
  fold(t('有没有相反的证据？','What could count against it?'),challengeFields(),'challenge')+
  fold(t('用早年的论文猜方向，再看后来做了什么','Guess a direction from early papers, then reveal later work'),replayFields(),'replay')+
  fold(t('这个想法改过几次？','How has the idea changed?')+' · '+history.length,logFields(),'journal')+'</div>';
  $('q').focus({preventScroll:true});window.scrollTo(0,0);
}
function challengeFields(){
  return '<p>'+t('贴一段可能不支持你想法的原文，或用已导入的论文。只寻找值得复读的句子。','Paste another passage or use imported papers. Results are reading leads.')+'</p>'+
    field('claim',t('你原来以为','I thought'),'',1500,card.topic)+
    area('other',t('另一篇摘要，可不填','Another abstract, optional'),'',40000)+
    field('terms',t('要找的关键词，可不填','Keywords, optional'),t('英文论文可填英文词，用逗号隔开','Use words in the original language, separated by commas'))+
    fold(t('有各组数据？检查有没有方向相反的组','Have group results? Check for reversed signs'),
    '<label for="expected">'+t('预期的差值','Expected difference')+'</label>'+select('expected',{positive:t('大于零','Positive'),negative:t('小于零','Negative')},'positive')+
    area('values',t('每行填组名、空格和差值。缺测写 NA','One label and difference per line. Use NA for missing.'),'A 0.4\nB -0.8\nC NA',3000))+
    '<div class="bar">'+btn('scan',t('查找线索','Find clues'))+btn('demo-scan',t('试一个虚构例子','Try fictional data'),'plain')+'</div><div id="hits" aria-live="polite"></div>';
}
function scan(){
  const ps=[...library];
  if(draft.text)ps.push({id:'input:paper',title:draft.title||t('起始原文','Starting passage'),text:draft.text});
  if(pick('other').trim())ps.push({id:'input:rival',title:t('补充原文','Second passage'),text:pick('other')});
  const values=pick('values').trim();
  const comparisons=values?[{label:'Direction',expected:pick('expected'),results:values.split(/\r?\n/).filter(v=>v.trim()).map(v=>{
    const parts=v.trim().split(/[\s,，]+/);
    if(parts.length!==2||!parts[1])throw Error(t('每行填一个组名和差值。','Use one group and difference per line.'));
    return {id:parts[0],value:/^NA$/i.test(parts[1])?null:Number(parts[1])};
  })}]:[];
  const sr=mf.challenge({claim:pick('claim'),papers:ps,terms:csv(pick('terms')),comparisons});
  const states={opposite:t('相反','Opposite'),consistent:t('相符','Same'),zero:t('为零','Zero'),missing:t('缺测','Missing')};
  const types={null:t('可能没有差异','Possible null finding'),alternative:t('可能另有原因','Possible alternative'),boundary:t('可能只在部分条件成立','Possible boundary')};
  $('hits').innerHTML='<p class="note">'+t('检查了 ','Screened ')+sr.screened+t(' 条，候选 ',' records · leads ')+sr.uniqueHits+t(' 条。未命中也不能排除反例。',' · No hits would still be inconclusive.')+'</p>'+
    sr.checks.map(c=>'<p>'+c.results.map(v=>esc(v.id)+' · '+states[v.status]).join(' / ')+'</p><small>'+t('只比较正负，不能用来判断显著性。','Signs only. This does not establish significance.')+'</small>').join('')+
    sr.hits.map(h=>'<b>'+types[h.kind]+'</b> · '+doi(h.doi,h.title||h.id)+'<blockquote>'+esc(h.quote)+'</blockquote>').join('')+
    '<p class="small">'+t('最多展示 8 条。先看研究对象、对照和结果是否可比，再决定要不要改想法。','Up to eight leads. Check population, comparator and outcome before revising.')+'</p>';
}
const samples=[
  [2016,'Dissecting the multicellular ecosystem of metastatic melanoma by single-cell RNA-seq','10.1126/science.aad0501'],
  [2016,'Single-cell RNA-seq supports a developmental hierarchy in human oligodendroglioma','10.1038/nature20123'],
  [2017,'Single-Cell Transcriptomic Analysis of Primary and Metastatic Tumor Ecosystems in Head and Neck Cancer','10.1016/j.cell.2017.10.044'],
  [2023,'Hallmarks of transcriptional intratumour heterogeneity across a thousand tumours','10.1038/s41586-023-06130-4'],
  [2024,'Integrative spatial analysis reveals a multi-layered organization of glioblastoma','10.1016/j.cell.2024.03.029']
].map(([year,title,doi],i)=>({year,title,doi,id:'study'+i,experts:['IT']}));
function replayFields(){
  return '<p>'+t('用你选的一组论文，或试读 Itay Tirosh 参与的 5 篇示例。只猜标题里常出现的方法，无法推断个人想法。','Use a collection or five selected papers coauthored by Itay Tirosh. This tests title patterns only.')+'</p>'+
    '<label for="set">'+t('用哪组论文','Papers')+'</label>'+select('set',{sample:t('五篇示例','Five-paper example'),custom:t('我导入的论文','My imported papers')},library.length?'custom':'sample')+
    field('year',t('用截至哪年的论文来猜？','Last training year'),'',4,'2021')+
    field('profile',t('作者代号，单作者文集可空着','Profile ID, optional for a single collection'),'experts[]',120)+
    '<div class="bar">'+btn('forecast',t('先猜一个方向','Make a guess'))+'</div><div id="guess" aria-live="polite"></div>';
}
const cites=rows=>'<ul>'+rows.map(p=>'<li>'+esc(p.year)+' · '+doi(p.doi,p.title)+'</li>').join('')+'</ul>';
function forecast(){
  const demo=pick('set')==='sample',set=demo?samples:library;
  if(!set.length)throw Error(t('请先从首页导入 JSON。','Import a collection on the first screen.'));
  revealed={papers:set,expert:demo?'IT':pick('profile').trim(),cutoff:Number(pick('year'))};
  const f=mf.predict(revealed),m=motifs();
  $('guess').innerHTML='<div class="note">'+(f.prediction?t('猜测的主题是','Our guess is ')+m[f.prediction]:t('暂不猜。早期命中不足两篇或方向并列。','Abstaining. Fewer than two hits or a tie.'))+'</div>'+
    t('早期题名，点击可查原文。','Early titles. Open each original paper.')+cites(set.filter(p=>f.training.includes(p.id)))+
    '<p class="small">'+Object.entries(f.votes).map(([k,v])=>m[k]+' '+v.length).join(' · ')+'</p>'+btn('reveal',t('揭晓后来的论文','Reveal later papers'))+'<div id="later"></div>';
}
function reveal(){
  const x=mf.replay(revealed),r=x.result,k=x.forecast.prediction,o=x.otherPapers;
  const s=k&&r.n?t('后来题名中符合的篇数为 ','Matching later titles · ')+r.hits.length+' / '+r.n:t('没有可评分的结果。','No score available.');
  $('later').innerHTML='<p class="note">'+s+(o.rate==null?'':t('，同期其他论文 ',' · Other later papers ')+o.hits.length+' / '+o.n)+'</p>'+
    '<p class="small">'+t('用标题中的固定词表计数，一篇可命中多个主题。选文会改变结果。重复或缺信息已排除 ','Counts use a fixed title dictionary. Themes overlap and selection matters. Duplicates or incomplete records excluded · ')+x.excluded.length+'</p>'+
    x.heldOut.map(p=>'<p>'+esc(p.year)+' · '+doi(p.doi,p.title)+'<br><small>'+(p.tags.map(k=>motifs()[k]).join(' · ')||'—')+'</small></p>').join('');
}
function logFields(){
  const last=history.at(-1),label=states();
  return (history.length?'<ol>'+history.map(h=>'<li><b>'+label[h.status]+'</b> · '+esc(h.at.slice(0,10))+'<br>'+esc(h.idea)+'<br>'+t('依据和原因','Reason and source')+' · '+esc(h.reason)+' · '+esc(h.evidence)+'<br>'+t('下一步','Next')+' · '+esc(h.test)+'</li>').join('')+'</ol>'+btn('export',t('导出全部版本 JSON','Export all versions')):'')+
    '<label for="state">'+t('现在怎么看？','Current view')+'</label>'+select('state',last?Object.fromEntries(Object.entries(label).filter(([k])=>k!=='proposed')):{proposed:label.proposed},last?'revised':'proposed')+
    area('idea',t('现在的想法','Idea'),'',2400,last?.idea||card.topic+' · '+card.question)+
    field('why',t('为什么这样想？','Why?'),t('哪条观察改变了你的想法？','What changed your mind?'),2600,last?'':card.source.move)+
    field('basis',t('依据或出处','Evidence or source'),'',2600,last?'':[card.source.doi,card.bridge?.selected&&[draft.title,card.bridge.selected.quote].join(' · ').slice(0,2000)].filter(Boolean).join(' · '))+
    area('test',t('可以怎么检验？','Next check'),'',2300,last?.test||card.action)+
    '<div class="bar">'+btn('record',t('追加一版','Add a version'),'primary')+'</div><p class="small">'+t('记录只保留在这一页。导出后可以在首页重新导入。','Export to keep versions. Reopen the file on the first screen.')+'</p>';
}
function openJournal(){
  const el=$('journal');el.open=true;el.scrollIntoView({behavior:'auto',block:'start'});
}
function record(){
  const entry={at:new Date().toISOString(),status:pick('state'),idea:pick('idea'),reason:pick('why'),evidence:pick('basis'),test:pick('test')};
  if(Object.values(entry).some(s=>!s.trim()))throw Error(t('需要填写想法、原因、依据和下一步。','Please add an idea, reason, source and next check.'));
  history=mf.journal({history,entry}).history;
  show();openJournal();
}
function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(history,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='methodfork-ideas-'+history.length+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function warn(e){$('notice').textContent=t('请检查输入。','Check your input. ')+e.message;$('notice').scrollIntoView({block:'nearest'});}
$('page').addEventListener('change',async e=>{
  const k=e.target.id;
  if(k==='usepaper'&&Number(pick(k))){
    const p=library[Number(pick(k))-1];
    $('title').value=(p.title||p.id).slice(0,800);$('text').value=p.text.slice(0,40000);
    draft.route='auto';draft.anchor=undefined;draft.focus='';draft.outcome='';
  }
  if(['set','year','profile'].includes(k)){$('guess').replaceChildren();revealed=null;}
  if(k==='route'){$('focus').value='';$('outcome').value='';draft.route=pick('route');build();$('adapt').open=true;$('adapt').scrollIntoView({block:'nearest'});}
  if(k!=='import'||!e.target.files[0])return;
  try{
    const file=e.target.files[0];
    if(file.size>5000000)throw Error('Maximum 5 MB.');
    const data=JSON.parse(await file.text());
    const arr=data.history||data.papers||data.items||data;
    if(!Array.isArray(arr)||!arr.length)throw Error('Expected a JSON array.');
    if(arr[0].status&&arr[0].idea){
      if(history.length)throw Error(t('本页已有记录。请在新标签页打开另一份。','Use another tab for a second notebook.'));
      history=mf.journal({history:arr}).history;draft.topic=history.at(-1).idea.slice(0,600);
      $('topic').value=draft.topic;build();openJournal();
    }else{
      const items=arr.map((p,i)=>({id:String(p.id??p.key??i+1),title:p.title||'',year:p.year||p.issued?.['date-parts']?.[0]?.[0]||p.date,doi:p.doi||p.DOI,text:p.text||p.abstractNote||p.abstract||'',experts:p.experts||[]}));
      mf.predict({papers:items,cutoff:2020});library=items;
      snapshot();start();$('paste').scrollIntoView({block:'center'});
    }
  }catch(e){warn(e);}
});
$('page').addEventListener('click',ev=>{
  if(ev.target.tagName!=='BUTTON')return;
  try{
    const k=ev.target.id;$('notice').textContent='';
    if(k.startsWith('ex-')){draft.route=k.slice(3);if(!pick('topic').trim()||Object.values(examples()).includes(pick('topic')))$('topic').value=examples()[draft.route];build();return;}
    if(k==='borrow'){draft.anchor=Number(pick('anchor'));draft.route='auto';$('focus').value='';$('outcome').value='';build();return;}
    if(k==='demo-scan'){
      $('values').value='A 0.4\nB -0.8\nC NA';
      $('claim').value=t('学习信心能预测成绩','Confidence predicts scores');
      $('other').value=t('虚构示例。学习信心与成绩不相关。','Fictional example. Confidence was not associated with scores.');
      $('terms').value=t('学习,成绩','confidence,scores');scan();return;
    }
    const fn={go:build,back:()=>{snapshot();start();},refine:()=>{draft.route=pick('route');build();},scan,forecast,reveal,save:()=>{if(!history.length)record();else openJournal();},record,export:download,continue:()=>{build();openJournal();}};
    if(Object.hasOwn(fn,k))fn[k]();
  }catch(e){warn(e);}
});
$('language').onclick=()=>{
  snapshot();lang=t('en','zh');
  window.history.replaceState(null,'','#'+lang+'/start');
  if(card)build();else start();
};
start();
})();

/* The web page only renders text. It never fetches the contents of a source URL. */
'use strict';
const engine = window.MethodFork;
const library = window.MethodForkLibrary;
const $ = id => document.getElementById(id);
const node = (type, text, cls) => {
  const el = document.createElement(type);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
const strings = {
  en: {
    record:'Use Zotero or a document JSON', recordLabel:'One document as JSON', cite:'Use matched quote',
    recordHelp:'Paste a single CSL-JSON item with abstract, a Zotero API item, or a record with title, authors, doi and text or full_md. Paste a short quote from it. Match offsets use normalized text.',
    guide:'Guide', new:'New method', h1:'Borrow a method.', h2:'Make it yours.',
    subtitle:'Try a sourced idea on your decision. Flip one assumption and see when the advice changes.',
    your:'Your decision', example:'Load example', constraint:'Constraint', check:'Check the fit', live:'Updates live',
    source:'Original words', edit:'Fork & edit ↗', plan:'Test & stopping rule', copy:'Copy brief',
    save:'Save .md', ask:'AI review prompt', local:'Only the answers drive the rules. Your text stays in this tab unless you share it.',
    opensource:'Open source · MIT · Works offline', link:'Copy example link', json:'Method JSON ↓', import:'Import JSON',
    make:'Build a method', about:'Start with a source you can use. Work by hand or copy a prompt for your preferred AI, then paste its JSON here.',
    material:'Source text for quote matching (optional, local)', materialHint:'The prompt excludes your source. Share only material you have permission to use. Imported links and advice need your review.',
    distill:'Copy extraction prompt', paste:'Paste or load JSON', blank:'Clear form', response:'Method JSON', load:'Fill in the form',
    requires:'Required conditions', add:'＋ Add condition', run:'Test my method', saveJson:'Save JSON',
    title:'Method title', author:'Author or organization', work:'Source title', url:'Public HTTPS link (optional)', locator:'Section, page or timestamp', quote:'Short verbatim quote',
    rule:'Your interpretation', move:'Action if all conditions hold', test:'Smallest useful test', stop:'What result would change your mind?',
    askField:'A condition phrased as a yes/no question', verify:'How to check if unsure', fallback:'Alternative if no', remove:'Remove',
    condition:'Condition', paths:'Flip one answer', next:'Next move', empty:'What decision are you facing?',
    fill:'Enter your own decision on the left or load an example.', copied:'Copied', reset:'New decision. Check the assumptions again.',
    matched:'Quote matched your text', mismatch:'The quote was not found in your text. Check the wording.', unchecked:'Source not checked',
    success:'Form ready. Review the content and choose Test my method.', caution:'Check the destination before opening a link from a custom method.',
    custom:'Custom', linkDone:'Example link copied. Your input is excluded.', download:'Copy this text manually.',
    intro:'A method combines one verifiable quote, an interpretation, and explicit conditions. The author supplied the quoted words. The checks and suggested actions are editorial examples.',
    guide2:'Start by changing an answer. A No calls for an alternative. With no failed conditions, an Unsure asks for evidence. All Yes answers suggest a small test. Each flip recalculates every condition.',
    guide3:'Use your own decision to compare methods. The fields carry over when you switch tabs. Free text is context for your brief and AI prompt. Only answers change the local rules.',
    guide4:'Use New method to create a card. Providing source text checks only whether the quote is present. Check the context yourself. Save your custom JSON before closing this tab. A new custom card replaces the previous one.',
    confirm:'Replace the current custom method? Download it first if you need a copy.', sampleConfirm:'Replace your decision and answers with this example?',
    titleCopy:'Copy text', sourceReminder:'Provide the material separately. Review any text before sending it to an AI tool.',
    inCase:'After all checks pass', notSaved:'One custom method per tab. Download JSON to keep it.', fileError:'Choose a UTF-8 JSON file under 150 KB.'
  },
  zh:{
    record:'使用 Zotero 或文档 JSON', recordLabel:'单条文档 JSON', cite:'使用匹配的引文',
    recordHelp:'粘贴带摘要的单条 CSL-JSON、Zotero API 条目或含 title、authors、doi 和 text 或 full_md 的文档。再粘贴原文短句，位置按规范化文本计算。',
    guide:'指南', new:'新建方法', h1:'读懂专家的方法，', h2:'试在你的问题上。',
    subtitle:'选一段有出处的观点，改变一个适用条件，看看建议会怎样变化。',
    your:'你的问题', example:'载入示例', constraint:'现实限制', check:'适用条件', live:'即时更新', source:'原文摘录', edit:'改成自己的方法 ↗',
    plan:'小测试与停止条件', copy:'复制决策简报', save:'保存 .md', ask:'AI 复核提示词', local:'只有选项参与规则判断。除非你主动分享，填写内容留在当前标签页。',
    opensource:'MIT 开源 · 可离线使用', link:'复制示例链接', json:'方法 JSON ↓', import:'导入 JSON',
    make:'建立自己的方法', about:'从有权使用的材料开始。可以手填，也可以复制提示词，在常用的 AI 工具中提炼，再把 JSON 粘贴回来。',
    material:'用于核对引文的原文（可选，仅在本地检查）', materialHint:'复制提炼提示词时不会带出原文。只分享有权使用的材料。导入的建议和网址需要自行复核。',
    distill:'复制提炼提示词', paste:'粘贴或载入 JSON', blank:'清空表单', response:'方法 JSON', load:'填入表单',
    requires:'必要条件', add:'＋ 添加条件', run:'试用我的方法', saveJson:'保存 JSON',
    title:'方法名称', author:'作者或机构', work:'原始资料名称', url:'公开的 HTTPS 链接（可选）', locator:'章节、页码或时间点', quote:'原文短引句', rule:'你对这个方法的解读',
    move:'所有条件满足后的行动', test:'成本最低的有效验证', stop:'什么结果会让你改变想法？', askField:'用是非题表达一条必要条件', verify:'不确定时如何核实', fallback:'条件不成立时怎么办',
    remove:'移除', condition:'条件', paths:'试着改变一个回答', next:'下一步', empty:'你现在需要做什么决定？', fill:'填写你自己的问题，或载入示例。',
    copied:'已复制', reset:'已切换为自定义问题，请重新判断条件。', matched:'引句与所填材料相符', mismatch:'未在材料中找到这句原文，请修正后再试。', unchecked:'来源未核对',
    success:'已填入，请核对内容，然后点击「试用我的方法」。', caution:'自定义方法中的外链请先核对网址。', custom:'自定义',
    linkDone:'已复制示例链接，没有包含你的输入。', download:'请手动复制以下内容。',
    intro:'每个方法从一段可核对的引文出发。引句来自作者，解读、适用条件和建议由项目编写者拟定。',
    guide2:'先改一个回答。有条件不满足时先看替代方案，其余条件中存在未知时先核实，全部满足才建议小范围试用。每次改变答案都会重新考虑全部条件。',
    guide3:'输入你的真实问题，再切换方法，可以比较不同视角。问题和限制会出现在简报与 AI 提示词中。网页的本地规则仅依据所选条件判断。',
    guide4:'点「新建方法」可以自制卡片。如果提供原文，页面仅核对引句是否出现，仍需检查上下文。记得保存 JSON，关闭标签页后内容不会保留。新自定义卡会替换旧卡。',
    confirm:'替换当前自定义方法？如需保留旧版，请先下载。', sampleConfirm:'用示例替换当前问题和回答？',
    titleCopy:'手动复制', sourceReminder:'原文请在需要时另行提供。发送给其他 AI 工具前，先核对内容。',
    inCase:'所有条件通过后', notSaved:'每个标签页保留一个自定义方法。请下载 JSON 保存。', fileError:'请选择小于 150 KB 的 UTF-8 JSON 文件。'
  }
};
const parts = location.hash.slice(1).split('/');
let lang = ['en','zh'].includes(parts[0]) ? parts[0] : (navigator.language.startsWith('zh') ? 'zh':'en');
let id = own(library,parts[1]) ? parts[1] : 'manual';
let mine = null, quoteStatus = 'unchecked', userCase = false, timer;
const answerBook = new Map();
const t = k => strings[lang][k] || engine.labels[lang][k] || k;
const outcomeName = key => engine.labels[lang][key];
const current = () => id === 'custom' ? mine : library[id][lang].card;
const example = () => library[id]?.[lang].example;
const selections = () => answerBook.get(id);
const readCase = () => ({ decision:$('decision').value, limit:$('limit').value, answers:selections() });
const report = () => engine.evaluate(current(), readCase());

function toast(s) {
  const dest = document.querySelector('dialog[open]') || document.body;
  dest.append($('notice'));
  $('notice').textContent = s;
  $('notice').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(()=> { $('notice').hidden = true; }, 3100);
}
function modal(heading, lines, code) {
  $('infoTitle').textContent = heading;
  $('infoBody').replaceChildren(...lines.map(x=>node('p',x)));
  if (code) {
    const box = node('textarea');
    box.rows = 8;
    box.readOnly = true;
    box.value = code;
    box.setAttribute('aria-label',heading);
    $('infoBody').append(box);
    $('info').showModal();
    box.focus();
    box.select();
  } else $('info').showModal();
}
async function copyText(s, message = t('copied')) {
  try { await navigator.clipboard.writeText(s); toast(message); }
  catch { modal(t('titleCopy'), [t('download')],s); }
}
function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], {type:type+';charset=utf-8'}));
  const a = node('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function saveJSON(card) {
  download('methodfork-method.json',JSON.stringify(card,null,2)+'\n');
}
function glyph(key) {
  const icons = {
    manual:['#dce5ff','#2345c4','M10 29V15l5-4v18m5 0V19l5-4v14m5 0v-6l3-2v8M8 32h26'],
    doors:['#ffe9ca','#934910','M10 32V9h19v23M11 10l12 3v21l-12-3M18 23h1m7 9h7'],
    rival:['#d4f3e5','#07614f','M8 20h24m-7-7 7 7-7 7M17 13l-7 7 7 7M21 8v3m0 19v3'],
    slice:['#ece2fc','#704295','M9 11h24v6H9zM9 22h9v10H9zm14 0h10v10H23z'],
    custom:['#dce5ff','#2345c4','M21 10v22M10 21h22']
  };
  const [bg,color,d] = icons[key];
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 42 42');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<rect width="42" height="42" rx="10" fill="'+bg+'"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}
function renderTabs() {
  $('tabs').classList.toggle('custom',!!mine);
  $('tabs').replaceChildren();
  for (const key of [...Object.keys(library), ...(mine ? ['custom'] : [])]) {
    const button = node('button',null,'tab');
    const card = key === 'custom' ? mine : library[key][lang].card;
    const name = node('span');
    name.append(node('b',card.title),node('span',key === 'custom' ? t('custom') : card.author,'name'));
    button.append(glyph(key),name);
    button.dataset.key = key;
    button.setAttribute('aria-pressed',String(id === key));
    button.onclick = () => {
      id = key;
      refresh();
      document.querySelector('.tab[aria-pressed=true]').focus({preventScroll:true});
    };
    $('tabs').append(button);
  }
}
function showSource(card) {
  $('quote').textContent = '“'+card.quote+'”';
  const ref = node(card.url ? 'a':'span',card.work+(card.url?' ↗':''));
  if (card.url) {
    ref.href = card.url;
    ref.target = '_blank';
    ref.rel = 'noopener noreferrer';
  }
  $('credit').replaceChildren(card.author+' · ',ref,' · '+card.locator);
  if (id==='custom') $('credit').append(node('p',t(quoteStatus)+(card.url?' · '+new URL(card.url).hostname+' · '+t('caution'):'')));
  $('rule').replaceChildren(node('strong',engine.labels[lang].rule+' · '),card.rule);
}
function setAnswer(index,value) {
  selections()[index]=value;
  for (const el of $('checks').querySelectorAll('[data-i="'+index+'"]'))
    el.setAttribute('aria-pressed',String(el.dataset.a===value));
  update();
}
function showChecks() {
  $('checks').replaceChildren();
  current().checks.forEach((c,i)=>{
    const group = node('div',null,'q');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',c.ask);
    const controls = node('div',null,'choices');
    engine.answers.forEach(a=>{
      const b = node('button',t(a));
      b.dataset.a = a;
      b.dataset.i = i;
      b.setAttribute('aria-pressed',String(selections()[i]===a));
      b.onclick = () => setAnswer(i,a);
      controls.append(b);
    });
    group.append(node('span',c.ask),controls);
    $('checks').append(group);
  });
}
function update() {
  const area = $('verdict');
  const paths = $('paths');
  paths.replaceChildren();
  let result;
  try { result=report(); } catch (e) {
    area.replaceChildren(node('h2',$('decision').value.trim() ? e.message : t('empty')),node('p',t('fill')));
  }
  ['ask','copy','save'].forEach(k=>{ $(k).disabled=!result; });
  $('protocol').hidden=!result;
  if (!result) { $('jump').hidden=true; return; }
  const {method:m,checks,status,actions,forks} = result;
  const statusRow = node('div',null,'row');
  statusRow.append(node('span',outcomeName(status),'state '+status),node('span',t('next'),'tag'));
  $('jump').hidden=false;
  $('jump').textContent=outcomeName(status)+' · '+t('next')+' ↓';
  area.replaceChildren(statusRow,node('h2',actions[0]));
  for (const extra of actions.slice(1)) area.append(node('p',extra,'extra'));
  const reason = checks.filter(c=>c.answer!=='yes').map(c=>c.ask+' → '+t(c.answer)).join(' · ');
  area.append(node('p',reason || m.rule,'why'));
  paths.append(node('span',t('paths'),'tag'));
  for (const f of forks) {
    const b=node('button',null,'path');
    const line=node('span',null,'from');
    line.append(node('span',t(f.from)+' → '+t(f.to)),node('span',outcomeName(f.status)+' ↗','to'));
    b.append(line,node('b',f.ask));
    b.onclick=()=>{
      setAnswer(f.index,f.to);
      paths.querySelectorAll('.path')[f.index].focus({preventScroll:true});
    };
    paths.append(b);
  }
  $('test').replaceChildren(node('b',t('inCase')+' · '),m.test);
  $('stop').replaceChildren(node('b',engine.labels[lang].stop+' · '),m.stop);
}
function refresh() {
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(el=>{ el.textContent=t(el.dataset.t); });
  $('language').textContent=lang==='en'?'中文':'English';
  $('decision').placeholder=t('empty');
  $('reset').hidden=id==='custom';
  $('link').hidden=id==='custom'||!$('lab').hidden;
  if (!userCase && example()) {
    $('decision').value=example().decision;
    $('limit').value=example().limit;
  }
  if (!answerBook.has(id))
    answerBook.set(id,(!userCase && example())?[...example().answers]:current().checks.map(()=>'unknown'));
  renderTabs();
  showSource(current());
  showChecks();
  update();
}
function changedInput() {
  if (!userCase || !$('decision').value.trim()) {
    if (!userCase) toast(t('reset'));
    userCase=true;
    answerBook.clear();
    answerBook.set(id,current().checks.map(()=>'unknown'));
    showChecks();
  }
  update();
}
$('language').onclick=()=>{ lang=lang==='zh'?'en':'zh'; refresh(); };
$('decision').oninput=$('limit').oninput=changedInput;
$('reset').onclick=()=>{
  if (userCase && !confirm(t('sampleConfirm'))) return;
  userCase=false;
  answerBook.clear();
  refresh();
};
$('save').onclick=()=>download('methodfork-brief.md',engine.brief(report(),lang),'text/markdown');
$('copy').onclick=()=>copyText(engine.brief(report(),lang));
$('ask').onclick=()=>modal(t('ask'),[t('sourceReminder')],engine.coach(report(),lang));
$('download').onclick=()=>saveJSON(current());
$('link').onclick=()=>copyText('https://rawdream-xu.github.io/methodfork/#'+lang+'/'+id,t('linkDone'));
$('help').onclick=()=>modal(t('guide'),['intro','guide2','guide3','guide4'].map(t));
document.querySelectorAll('.close').forEach(b=>{ b.onclick=()=>b.closest('dialog').close(); });
// Keep method data separate from the user's case, answers and original source text.
let serial = 0;
function buildFields(parent,limits,initial) {
  for (const [key,max] of Object.entries(limits)) {
    const el = node(max>210 && key!=='url' ? 'textarea':'input');
    el.id = 'entry'+(++serial);
    el.dataset.field=key;
    el.maxLength=max;
    el.required=key!=='url';
    el.value=initial?.[key]||'';
    if(el.tagName==='TEXTAREA') el.rows=2;
    const label = node('label',t(key==='ask'?'askField':key));
    label.htmlFor=el.id;
    parent.append(label,el);
  }
}
function renumber() {
  const list=$('editorChecks').children;
  Array.from(list).forEach((f,i)=>{
    f.querySelector('legend').textContent=t('condition')+' '+(i+1);
    f.querySelector('button').disabled=list.length===1;
  });
  $('addCheck').disabled=list.length>=4;
}
function addRow(value) {
  if ($('editorChecks').children.length>=4) return;
  const box=node('fieldset');
  const remove=node('button',t('remove'),'small');
  remove.type='button';
  remove.onclick=()=>{ box.remove(); renumber(); };
  box.append(node('legend'),remove);
  buildFields(box,engine.checkFields,value);
  $('editorChecks').append(box);
  renumber();
}
function populate(card) {
  $('fields').replaceChildren();
  $('editorChecks').replaceChildren();
  buildFields($('fields'),engine.fields,card);
  (card?.checks || [null]).forEach(addRow);
  $('validation').textContent='';
}
function clearRecord() {
  for(const k of ['documentJSON','snippet','where']) $(k).value='';
  $('captureMessage').textContent='';
  document.querySelector('.records').open=false;
}
function openBuilder(mode) {
  clearRecord();
  $('material').value='';
  $('raw').value='';
  $('file').value='';
  $('badJSON').textContent='';
  $('pasteBox').hidden=mode!=='import';
  populate(mode==='fork'?current():null);
  $('builder').showModal();
  $('builder').scrollTop=0;
}
function readFields(elem) {
  return Object.fromEntries(Array.from(elem.querySelectorAll('[data-field]'),el=>[el.dataset.field,el.value]));
}
function checked(card) {
  const valid=engine.validate(card);
  const status=engine.anchor(valid,$('material').value);
  if(status==='mismatch') throw Error(t('mismatch'));
  return {valid,status};
}
function applyForm(save) {
  if (!$('editor').reportValidity()) return;
  try {
    const {valid,status}=checked({version:1,...readFields($('fields')),checks:Array.from($('editorChecks').children,readFields)});
    $('validation').textContent='';
    if(save) { saveJSON(valid); return; }
    if(mine && !confirm(t('confirm'))) return;
    mine=valid;
    quoteStatus=status;
    id='custom';
    if(!userCase) {
      $('decision').value='';
      $('limit').value='';
      answerBook.clear();
    }
    userCase=true;
    answerBook.delete(id);
    $('builder').close();
    refresh();
    $('decision').focus();
    toast(t('notSaved'));
  } catch (e) { $('validation').textContent=e.message; }
}
$('jump').onclick=()=>{ $('verdict').scrollIntoView({block:'start'}); $('verdict').focus({preventScroll:true}); };
$('newGuide').onclick=$('help').onclick;
$('addCheck').onclick=()=>addRow();
$('create').onclick=()=>openBuilder('new');
$('edit').onclick=()=>openBuilder('fork');
$('import').onclick=()=>openBuilder('import');
$('openJSON').onclick=()=>{ $('pasteBox').hidden=false; $('raw').focus(); };
$('distill').onclick=()=>copyText(engine.distill(lang));
$('editor').onsubmit=e=>{ e.preventDefault(); applyForm(false); };
$('saveCard').onclick=()=>applyForm(true);
$('file').onchange=async()=>{
  const f=$('file').files[0];
  if (!f) return;
  $('badJSON').textContent='';
  $('raw').value='';
  if(f.size>150000) { $('badJSON').textContent=t('fileError'); return; }
  try { $('raw').value=await f.text(); } catch { $('badJSON').textContent=t('fileError'); }
};
$('parse').onclick=()=>{
  try {
    const {valid,status}=checked(engine.parse($('raw').value));
    populate(valid);
    $('badJSON').textContent='';
    $('pasteBox').hidden=true;
    toast(t(status)+' · '+t('success'));
    $('fields').querySelector('input').focus();
  } catch(e){ $('badJSON').textContent=e.message; }
};
$('capture').onclick=()=>{
  try {
    const doc=JSON.parse($('documentJSON').value);
    const citation=window.MethodForkEvidence.capture(doc,$('snippet').value,$('where').value);
    const row=Array.isArray(doc)?doc[0]:doc;
    const source=row.data && typeof row.data==='object'?row.data:row;
    const key=citation.locator.match(/(full_md|text|passage|abstractNote|abstract) @ [0-9]+$/)[1];
    $('material').value=source[key];
    for(const [k,v] of Object.entries(citation))
      $('fields').querySelector('[data-field="'+k+'"]').value=v;
    clearRecord();
    toast(t('matched'));
  } catch(e) { $('captureMessage').textContent=e.message; }
};
$('blank').onclick=()=>{ clearRecord(); $('raw').value=''; $('file').value=''; $('material').value=''; $('badJSON').textContent=''; populate(null); };
refresh();

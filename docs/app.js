'use strict';
(() => {
const data=window.MEDICAL_ATLAS, I=window.glyph;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const safeURL=u=>{try{const a=new URL(u);return ['https:','http:'].includes(a.protocol)&&!a.username&&!a.password?a.href:''}catch{return ''}};
const unique=a=>[...new Set(a)], idx=a=>new Map(a.map(s=>[s.id,s]));
const CAT={anatomy:['解剖与组织','anatomy','#3064d8','#e9f1ff'],phys:['生理学','phys','#068678','#e2f6f1'],cell:['细胞生物学','cell','#8855d8','#f1ebff'],molecule:['分子基础','molecule','#3068c7','#e7f2ff'],path:['病理与病理生理','patho','#d24a54','#ffedef'],dev:['发育生物学','dev','#377d59','#e7f5e9'],evo:['进化生物学','evo','#8b662c','#fff1d9'],drug:['靶点与药理','drug','#c06520','#fff0df'],method:['研究方法','method','#087b97','#e3f5fb'],custom:['自定义','note','#586791','#edf0fa']};
const cats=Object.keys(CAT).slice(0,-1), systems=idx(data.systems), refs=idx(data.sources), paths=idx(data.paths);
const main=$('#main'),modal=$('#overlay'),side=$('#side');

const storageKey='medical-atlas.personal.v1';
const empty=()=>({version:1,saved:[],notes:{},custom:[],done:[]});
let me=empty(),isPrivate=false;
try{const s=localStorage.getItem(storageKey);if(s)me=validateBackup(JSON.parse(s))}catch{isPrivate=true}
let nodes,edges,list,adj,active='heart',route='home',params=[],currentCat='all',ctx={},timer,cleanup=()=>{};
function reindex(){
 list=[...data.nodes,...me.custom];nodes=idx(list);edges=[...data.edges];
 for(const n of me.custom)for(const e of n.links)edges.push({a:n.id,b:e.id,r:e.r,note:e.note,personal:true});
 adj=new Map(list.map(n=>[n.id,[]]));
 for(const e of edges){adj.get(e.a)?.push(e);adj.get(e.b)?.push(e)}
}
reindex();
const norm=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\s\-\u2010-\u2015_·，、,]/g,'').replace(/alpha/g,'α').replace(/beta/g,'β').replace(/gamma/g,'γ');
const catName=n=>n.lens||CAT[n.cat][0];
function remember(msg){
 try{if(isPrivate)throw 0;localStorage.setItem(storageKey,JSON.stringify(me));if(msg)toast(msg);return true}
 catch{toast('浏览器未能保存。请在「我的条目」导出备份。');return false}
}
function toast(t){clearTimeout(timer);const box=$('#toast');box.textContent=t;box.classList.add('show');timer=setTimeout(()=>box.classList.remove('show'),3200)}
function btn(action,icon,label,extra='',cls='plain',size=19){return `<button type="button" data-act="${action}" aria-label="${esc(label)}" title="${esc(label)}" class="${cls}" ${extra}>${I(icon,size)}</button>`}
const catStyle=c=>`--ink:${CAT[c][2]};--wash:${CAT[c][3]}`;
const ico=n=>`<span class="tile" style="${catStyle(n.cat)}">${I(CAT[n.cat][1],23)}</span>`;
const badge=n=>`<span class="badge" style="${catStyle(n.cat)}">${esc(catName(n))}</span>`;
function art(id){return `<span class="sys-index" aria-hidden="true">${String(data.systems.findIndex(s=>s.id===id)+1).padStart(2,'0')}</span>`}
const sysFor=n=>systems.get(n.system);
function savedBtn(id){
 const yes=me.saved.includes(id);return btn('save','save',yes?'取消收藏':'收藏条目',`data-id="${id}" aria-pressed="${yes}"`,'plain star'+(yes?' is-saved':''),19)
}
function save(id){
 if(!nodes.has(id))return;
 const has=me.saved.includes(id);
 if(has)me.saved=me.saved.filter(n=>n!==id);else me.saved.unshift(id);
 remember(has?'已取消收藏':'已加入我的收藏');
 $$('button[data-act=save]').filter(e=>e.dataset.id===id).forEach(b=>b.outerHTML=savedBtn(id));
 if(route==='saved'&&!modal.open)render(false);
}
function nav(){
 const looking=({node:'system',series:'feed',topic:'topics',graph:'network',theme:'subject'})[route]||route;
 const reading=route==='node'&&nodes.has(params[0]);
 const links=pairs=>pairs.map(([id,text])=>`<a href="#${id}" ${looking===id?'aria-current="page"':''}>${text}</a>`).join('');
 const systemLinks=`<nav class="sysnav" aria-label="按系统浏览">${data.systems.map(s=>`<a href="#system/${s.id}" data-system="${s.id}" ${s.id===active&&looking==='system'?'aria-current="page"':''}>${esc(s.name)}</a>`).join('')}</nav>`;
 $('#top').innerHTML=`<div class="bar">
  ${btn('menu','menu','打开目录','aria-expanded="false" aria-controls="side"','plain mobile-menu',22)}
  <a class="brand" href="#feed" aria-label="医学图谱首页"><img src="${esc($('link[rel=icon]').href)}" width="27" height="27" alt="">医学图谱</a>
  <nav class="tabs" aria-label="主要栏目"><a href="#feed" ${looking==='system'||looking==='feed'?'aria-current="page"':''}>阅读</a>${links([['library','文献库']])}</nav>
  <div class="actions">
   <button type="button" class="find" data-act="search" aria-label="搜索正文或文献">${I('find',17)}<span>搜索正文或文献</span><kbd>Ctrl K</kbd></button>
   <button type="button" class="add" data-act="add" aria-label="添加条目">${I('plus',18)}<span>添加条目</span></button>
  </div></div>`;
 const close=btn('closemenu','close','关闭目录','','plain closemenu');
 const chapter=reading?`<div class="sidehead"><a href="#system/${active}">${I('back',14)}${esc(systems.get(active).name)}</a>${close}</div>
   <nav class="chapters" aria-label="本系统条目">${list.filter(n=>n.system===active).map((n,i)=>`<a href="#node/${n.id}" ${n.id===params[0]?'aria-current="page"':''}><span>${String(i+1).padStart(2,'0')}</span><span class="chapter-name">${esc(n.name)}</span></a>`).join('')}</nav>
   <details class="switcher"><summary>${I('grid',16)}切换系统 ${I('down',14)}</summary>${systemLinks}</details>`
   :`<div class="sidehead"><a class="all-posts" href="#feed" ${route==='feed'?'aria-current="page"':''}>全部文章</a>${close}</div><nav class="series-side" aria-label="跨系统专题"><a href="${series.path}" ${route==='series'?'aria-current="page"':''}>${series.title}专题</a></nav>${systemLinks}`;
 side.innerHTML=`${chapter}
  <nav class="sidebottom" aria-label="个人资料">
   <a href="#saved" class="topmark" ${route==='saved'?'aria-current="page"':''}>${I('save',16)}我的收藏</a>
   <a href="#personal" ${route==='personal'?'aria-current="page"':''}>${I('folder',16)}我的条目</a>
   <details ${['subject','network','topics','about'].includes(looking)?'open':''}><summary>${I('down',16)}更多</summary>
    ${links([['subject','学科索引'],['topics','专题研读'],['network','知识网络'],['about','关于图谱']])}
   </details>
  </nav>`;
 revealSelection();
}
function revealSelection(){
 const a=side.querySelector('a[aria-current="page"]');
 if(!a||!side.clientHeight)return;
 const item=a.getBoundingClientRect(),box=side.getBoundingClientRect();
 if(item.top<box.top+8||item.bottom>box.bottom-8)side.scrollTop+=item.top-box.top-side.clientHeight/2;
}
function row(n,scope=false){
 return `<div class="entry"><a href="#node/${n.id}">
   <div class="entrybody"><div class="name"><h3>${esc(n.name)}</h3>${n.personal?'<small>个人</small>':''}${badge(n)}</div>
    <p>${scope?`<span class="quiet">${sysFor(n).name} · </span>`:''}${esc(n.summary)}</p>
   </div></a>${savedBtn(n.id)}</div>`
}
function none(title,body='',link=''){return `<div class="empty">${I('book',30)}<h3>${title}</h3><p>${body}</p>${link}</div>`}
const options=(obj,chosen)=>Object.entries(obj).map(([k,v])=>`<option value="${esc(k)}"${chosen===k?' selected':''}>${esc(v)}</option>`).join('');
const select=(id,label,items,value,icon='')=>`<label class="sel">${icon?I(icon,16):''}<select ${id} aria-label="${label}">${options(items,value)}</select>${I('down',13)}</label>`;

const themes=idx(window.MEDICAL_THEMES);
function subjects(k){
 const lens=cats.includes(k)?k:'all';
 const group=categoryMap(data.nodes), ns=list.filter(n=>inCat(n,lens));
 main.innerHTML=`${heading('学科索引','横向比较不同器官中的共同机制，或按学科查阅所有系统的条目。',`<a class="secondary" href="#network">${I('graph',17)}系统全图</a>`)}
 <section class="themesets">${window.MEDICAL_THEMES.map(t=>`<a class="card themelink" href="#theme/${t.id}">${ico({cat:t.icon})}<span><b>${t.name}</b><small>${unique(t.ids.map(id=>nodes.get(id).system)).length} 个系统 · ${t.ids.length} 篇条目</small></span>${I('next',15)}</a>`).join('')}</section>
 <div class="card subject"><div class="categorytabs">${Object.entries(group).map(([key,label])=>`<a href="#subject/${key}" ${lens===key?'aria-current="true"':''}>${label}</a>`).join('')}</div>
 <div class="secthead"><h2>${group[lens]} <small>${ns.length}</small></h2>${select('id="subs"','按系统筛选',{all:'全部系统',...sysOptions},'all')}</div><div id="sublist"></div></div>`;
 function show(){
  const sys=$('#subs').value,rows=ns.filter(n=>sys==='all'||n.system===sys);
  $('.subject .secthead small').textContent=rows.length;
  $('#sublist').innerHTML=rows.map(n=>row(n,true)).join('')||none('该系统目前没有对应条目')
 }
 $('#subs').onchange=show;show()
}
function themePage(c){
 const ns=c.ids.map(id=>nodes.get(id)),refsUsed=unique(ns.flatMap(n=>[...n.refs,...(data.profiles[n.id]||[]).flatMap(p=>p.refs)]));
 main.innerHTML=`${crumbs([['学科索引','#subject'],[c.name]])}<div class="reader-layout">
 <article class="card paper"> <div class="eyebrow"><i></i>共同机制</div><h1>${c.name}</h1><p class="lead">${c.intro}</p>
 <div class="prose">${c.body.map(t=>`<p>${t}</p>`).join('')}</div>
 <div class="section-links"><h2>分系统研读</h2>${ns.map(n=>row(n,true)).join('')}</div>${citations(refsUsed)}</article>
 <div class="rightside"><div class="card compact"><h2>涉及系统</h2>${unique(ns.map(n=>n.system)).map(s=>`<a class="along" href="#system/${s}">${art(s)}<span class="spacer">${sysOptions[s]}</span>${I('next',16)}</a>`).join('')}</div>
 <div class="card compact"><h2>其他共同机制</h2>${window.MEDICAL_THEMES.filter(t=>t.id!==c.id).map(t=>`<a class="along" href="#theme/${t.id}">${t.name}${I('next',14)}</a>`).join('')}</div></div></div>`;
}
function panorama(k){
 const focus=systems.get(k),pair=edges.filter(e=>nodes.get(e.a)?.system!==nodes.get(e.b)?.system);
 const pos={skin:[0,0],lung:[1,0],blood:[2,0],repro:[3,0],immune:[0,1],heart:[1,1],kidney:[2,1],msk:[3,1],neuro:[0,2],sense:[1,2],endo:[2,2],gut:[3,2]};
 const crossAll=new Map();
 for(const e of pair){
  const a=nodes.get(e.a).system,b=nodes.get(e.b).system;if(!pos[a]||!pos[b])continue;
  const key=[a,b].sort().join('-');
  if(!crossAll.has(key))crossAll.set(key,[]);crossAll.get(key).push(e)
 }
 const related=new Set(),picked=pair.filter(e=>!focus||[nodes.get(e.a).system,nodes.get(e.b).system].includes(k));
 function lines(mobile){
  const pt=id=>mobile?[pos[id][1]*2+1,pos[id][0]*2+1]:[pos[id][0]*2+1,pos[id][1]*2+1];
  return `<svg viewBox="0 0 ${mobile?'6 8':'8 6'}" class="netsvg ${mobile?'small':''}" preserveAspectRatio="none" aria-hidden="true">${[...crossAll].map(([name,grp])=>{
   const [a,b]=name.split('-'),[x,y]=pt(a),[u,v]=pt(b),hit=!focus||[a,b].includes(k);
   if(hit){related.add(a);related.add(b)}
   return `<line x1="${x}" x2="${u}" y1="${y}" y2="${v}" vector-effect="non-scaling-stroke" stroke="${hit?'#718e88':'#e1e6e4'}" stroke-width="${grp.length>1?3:1.7}"/><circle cx="${(x+u)/2}" cy="${(y+v)/2}" r=".047" fill="${hit?'#466861':'#c4d0e3'}"/>`
  }).join('')}</svg>`
 }
 main.innerHTML=`${heading('知识网络','选择一个系统，查看它与其他系统的联系。点击关联中的条目可继续阅读。',`<a class="primary" href="#graph/${(focus||systems.get(active)).focus}">${I('route',17)}查询条目路径</a>`)}
 <div class="panocontent"><section class="card atlasmap"><div class="secthead"><h2>系统全图 <small>${pair.length} 条跨系统关联</small></h2>${focus?'<a class="linkbtn" href="#network">显示全部</a>':''}</div><div class="panobox">
 ${lines(false)}${lines(true)}${data.systems.map(s=>`<a href="#network/${s.id}" class="maporgan ${!related.has(s.id)?'dim':''}" style="--c:${pos[s.id][0]+1};--r:${pos[s.id][1]+1}" ${k===s.id?'aria-current="true"':''}>${art(s.id)}<b>${s.name}</b></a>`).join('')}</div>
 <div class="mapfoot">${focus?`<a class="linkbtn" href="#system/${focus.id}">进入${focus.name} ${I('right',16)}</a>`:`<span>连线表示两个系统之间有条目关联，粗线表示多条关联。</span>`}</div></section>
 <section class="card compact panorels"><h2>${focus?focus.name+'的联系':'跨系统关联'} <small>${picked.length}</small></h2>${picked.map(e=>directed(e,focus&&nodes.get(e.b).system===k?e.b:e.a)).join('')}</section></div>`
}

function categoryMap(ns){
 let c={all:'全部学科'};
 for(let k of cats) if(ns.some(n=>n.cat===k))c[k]=CAT[k][0];
 for(let n of ns)if(n.lens)c['lens-'+n.lens]=n.lens;
 return c
}
const inCat=(n,k)=>k==='all'||n.cat===k||'lens-'+n.lens===k;
function showGroup(s){
 const all=list.filter(n=>n.system===s.id), opts=categoryMap(all);
 if(!Object.hasOwn(opts,currentCat))currentCat='all';
 const entries=all.map((n,i)=>inCat(n,currentCat)?`<li class="entry"><a href="#node/${n.id}">
   <span class="entry-num">${String(i+1).padStart(2,'0')}</span>
   <span class="term">${esc(n.name)}${n.personal?'<small>个人</small>':''}</span>
   ${badge(n)}${I('next',15)}</a></li>`:'').filter(Boolean);
 $('#entries').innerHTML=`<div class="systemhead"><h1>${esc(s.name)}</h1>${perspectives[s.id]?`<a class="to-reading" href="#system/${s.id}">${I('book',15)}返回阅读</a>`:''}<span class="total">${entries.length} 条</span>${select('id="category"','筛选学科',opts,currentCat)}</div>
 <ol class="results" aria-label="${esc(s.name)}目录">${entries.join('')}</ol>`
}
// Essays and the reference index both link to the same underlying evidence.
const perspectives=window.MEDICAL_PERSPECTIVES;
const angles=Object.entries(perspectives).flatMap(([system,d])=>d.views.map(v=>{
 const body=v.paras.map(p=>p.text).join(' ');
 const plain=body.replace(/\[([^\]]+)\]\(#[^)]+\)/g,'$1');
 return {...v,system,subject:d.subject,href:'#system/'+system+'/'+v.id,
   keywords:norm([d.subject,v.title,v.angle,plain].join(' ')),
   articles:unique([...body.matchAll(/\]\(#node\/([\w-]+)/g)].map(m=>m[1])),
   sources:unique(v.paras.flatMap(p=>p.refs))};
}));
function angleLinks(views){
 return views.map(v=>`<a href="${v.href}"><span>${esc(systems.get(v.system).name)}</span><span>${esc(v.title)}</span>${I('next',14)}</a>`).join('')
}
function linkedViews(n){
 const related=angles.filter(v=>v.articles.includes(n.id));
 return related.length?`<details class="extra incontext"><summary>相关文章 · ${related.length}</summary><nav class="view-links" aria-label="链接到此处的文章">${angleLinks(related)}</nav></details>`:''
}
function angleText(value){
 // Render a small, explicit link grammar. No HTML or user URLs are interpreted.
 const re=/\[([^\]]+)\]\((#(?:node|system)\/[a-z0-9/-]+)\)/g;
 let at=0,html='';
 for(const m of value.matchAll(re)){
  html+=typeset(value.slice(at,m.index));
  html+=`<a href="${m[2]}"${m[2].startsWith('#system/')?' class="cross-view"':''}>${typeset(m[1])}</a>`;
  at=m.index+m[0].length
 }
 return html+typeset(value.slice(at))
}
// Stable article URLs keep existing citations and bookmarks usable. Editorial
// order is independent of the organ index. The first paragraph is the preview.
const byStory=new Map(angles.map(v=>[v.system+'/'+v.id,v]));
const lineup=window.MEDICAL_READING||angles.map(v=>({post:v.system+'/'+v.id,next:[]}));
const stories=lineup.map(({post})=>byStory.get(post)).filter(Boolean);
const following=new Map(lineup.map(({post,next})=>[post,next]));
const indexLink=s=>`<a class="open-index" href="#system/${s.id}/index">${I('list',16)}条目索引</a>`;
function storyList(s){
 const selection=s?stories.filter(v=>v.system===s.id):stories;
 const head=s?`<div class="reading-title"><h1>${esc(s.name)}</h1>${indexLink(s)}</div>`:'<h1 class="sr">全部文章</h1>';
 main.classList.add('reading-system','stream');
 main.innerHTML=head+`<section class="articles" aria-label="${s?esc(s.name):'全部'}文章">
 ${selection.map(v=>{
  const name='title-'+v.system+'-'+v.id;
  const opening=v.paras[0].text.replace(/\[([^\]]+)\]\(#[^)]+\)/g,'$1');
  return `<article class="preview">
   ${s?'':`<a class="section-name" href="#system/${v.system}">${esc(systems.get(v.system).name)}</a>`}
   ${series.label(v)}
   <a class="read-story" href="${v.href}" aria-labelledby="${name}">
    <h2 id="${name}">${esc(v.title)}</h2><p>${typeset(opening)}</p>
   </a></article>`
 }).join('')}</section>
 <div class="reading-end"><a href="#feed">${s?'全部文章':'回到开头'}</a></div>`;
}
function readNext(v){
 const continuations=following.get(v.system+'/'+v.id)||[];
 const items=continuations.map(([target,line])=>{
  const other=byStory.get(target);
  return other?`<a href="${other.href}"><strong>${esc(other.title)}</strong>${line?`<span>${esc(line)}</span>`:''}</a>`:''
 }).join('');
 return items?`<nav class="more-reading" aria-label="接着读"><h2>接着读</h2>${items}</nav>`:''
}
function systemReading(s,v){
 const pages=Object.assign({},...v.paras.slice().reverse().map(p=>p.pages));
 const body=v.paras.map((p,i)=>paragraph(angleText(p.text),citeMark(v.sources.filter(k=>p.refs.includes(k)),v.sources,p.pages))+series.insert(v,i)).join('');
 main.classList.add('reading-system');
 main.innerHTML=`<article class="paper perspective" data-view="${v.id}" data-system-id="${s.id}">
   <nav class="story-nav" aria-label="阅读导航">
    <a class="return" href="#feed" data-return>${I('back',15)}${visit.inside?'返回':'全部文章'}</a>
    <a href="#system/${s.id}">${esc(s.name)}</a>${indexLink(s)}
   </nav>
   ${series.label(v)}
   <h1>${esc(v.title)}</h1>
   <div class="prose">${body}</div>
   ${series.edge(v)}
   ${citations(v.sources,false,pages)}
   ${readNext(v)}
  </article>`;
 series.refresh();
}
function home(s){
 if(perspectives[s.id]&&params[1]!=='index'){
  const v=byStory.get(s.id+'/'+params[1]);
  return v?systemReading(s,v):storyList(s)
 }
 main.innerHTML=`<section id="entries" aria-label="条目索引"></section>
  <div class="endlinks"><a href="#graph/${s.focus}">条目关联</a><a href="#topics">专题研读</a></div>`;
 showGroup(s)
}
function question(s){
 return `<section class="card question"><h2>${I('bulb',22)}思考题</h2><details><summary><span>${s.question}</span><span class="reveal">${I('down',15)}</span></summary><p>${s.answer}</p>${citations(s.refs)}</details></section>`
}


function neighborIds(k){
 return unique((adj.get(k)||[]).map(e=>e.a===k?e.b:e.a)).filter(i=>nodes.has(i))
}

const crumbs=(items)=>`<nav class="crumb" aria-label="当前位置">${items.map(([name,url])=>url?`<a href="${url}">${esc(name)}</a>`:`<span>${esc(name)}</span>`).join(I('next',13))}</nav>`;
function citations(ids,open=false,pages={}){
 if(!ids?.length)return '';
 return `<details class="citations" ${open?'open':''}><summary>${I('book',16)}参考资料 · ${ids.length} ${I('down',14)}</summary>${ids.map(k=>refCard(refs.get(k),true,pages[k])).join('')}</details>`
}
function linked(u,title,cl='out'){
 const href=safeURL(u);
 return href?`<a class="${cl}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(title)} ${I('external',14)}</a>`:esc(title)
}
const zLocal=location.protocol==='file:'?window.ZOTERO_BINDINGS:null;
function zotero(r,page){
 const id=zLocal?.items?.[r.id],valid=k=>typeof k==='string'&&/^[A-Z0-9]{8}$/.test(k);
 if(!valid(id?.item))return '';
 const at=page||id.pages?.[params[0]]||id.page,place=Number.isInteger(at)?'?page='+at:'';
 const open=(href,title,ico)=>'<a class="out" href="'+href+'">'+I(ico,14)+' '+title+'</a>';
 let s=open('zotero://select/library/items/'+id.item,'Zotero 书目','library');
 if(valid(id.pdf))s+=open('zotero://open-pdf/library/items/'+id.pdf+place,place?'打开 PDF · 第 '+at+' 页':'打开 PDF','book');
 if(valid(id.file))s+=open('zotero://select/library/items/'+id.file,'结构文件','layers');
 return s
}
function hasPDF(r){
 return Boolean(r.pdf||zLocal?.items?.[r.id]?.pdf)
}
function material(r,at){
 const direct=zLocal?.items?.[r.id];
 if(r.pdf&&!direct?.pdf){
  const label=r.pdf.edition?r.pdf.edition+' PDF':r.kind==='药品说明书'?'说明书 PDF':'公开 PDF';
  const pg=at||r.pdf.page,page=pg>1||at?'#page='+pg:'';
  return linked(r.pdf.url+page,label,'out directdoc')
 }
 if(r.coordinates&&!direct?.file)return linked(r.coordinates,'PDB 坐标','out directdoc');
 return ''
}
function refCard(r,small=false,page){
 if(!r)return '';
 return `<article class="ref ${small?'refsmall':''}"><div class="refbody">
 <div class="meta"><span>${esc(r.kind)}</span> ${esc([r.author,r.year,r.journal].filter(Boolean).join(' · '))}</div>
 ${linked(r.url,r.title,'reftitle')}
 <p>${esc(r.where)}</p>
 <div class="rsopts">${zotero(r,page)}${material(r,page)}${r.doi?linked('https://doi.org/'+r.doi,'DOI '+r.doi):r.isbn?`<span>ISBN ${r.isbn}</span>`:''}${r.pmid?linked('https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/','PMID '+r.pmid):''}
 <button data-act="ris" data-id="${r.id}">${I('export',14)} RIS</button>
 ${small?'':`<button data-act="used" data-id="${r.id}">引用位置 ${I('next',13)}</button>`}</div>
 </div></article>`
}
function directed(e,pivot){
 let from=nodes.get(e.a),to=nodes.get(e.b),other=pivot===e.b?from:to;
 if(!from||!to)return '';
 const ref=refs.get(e.ref);
 return `<article class="rel"><div class="direction"><a href="#node/${from.id}" class="${from.id===pivot?'pivot':''}">${esc(from.name)}</a><span>${esc(e.r)} ${I('right',14)}</span><a href="#node/${to.id}" class="${to.id===pivot?'pivot':''}">${esc(to.name)}</a></div>
 <p>${esc(e.note)}</p>
 <div class="notice">${sysFor(other).name} · ${ref?linked(ref.url,[ref.author,ref.year].filter(Boolean).join('，')):'个人关联'}</div></article>`
}
function personRef(n){
 if(!n.personal||!n.source)return'';
 return `<div class="paper-person"><h2>资料来源</h2>${linked(n.source,n.source)}</div>`
}
 // Keep quantities, their units and short expressions together across Chinese line breaks.
 function typeset(value){
  const units=/(\d+(?:\.\d+)?) (mL\/\(kg·min\)|mL\/min|mL\/dL|mmHg·min\/L|cmH₂O|L\/min|mmHg|cm\/s|m\/s|mL|μm|nm|cm[²³]?|L|ms|s|min|g|次|名|人|周|搏|个百分点)/g;
  const equations=/R = ΔP\/Q|Q = ΔP\/R|σ ≈ Pr\/\(2h\)|SV = EDV − ESV|CO = HR × SV|ΔP ≈ 4v²|πab\/4|[0-9.]+ [÷×] [0-9]+ = [0-9.]+/g;
  return esc(value).replace(/\b(P|p|j)_(f|d|w)\b/g,'<span class="aq-symbol">$1<sub>$2</sub></span>').replace(units,'$1\u00a0$2').replace(equations,eq=>'<span class="equation">'+eq+'</span>')
 }
function citeMark(ids,all,pages={}){
 return ids.length?`<sup><button class="cite" data-act="cite" data-refs="${ids.join(' ')}" data-pages="${ids.map(k=>pages[k]||0).join(' ')}" aria-label="查看参考资料 ${ids.map(k=>all.indexOf(k)+1).join('、')}">[${ids.map(k=>all.indexOf(k)+1).join(', ')}]</button></sup>`:'';
}
function paragraph(body,ref){
  // Keep a source marker on the same line as the end of its sentence.
  const tail=ref&&body.match(/(?:[\p{Script=Han}]{2,4}|\d+(?:\.\d+)?\u00a0[\p{L}²³/]+)[。！？]$/u);
  if(tail)return `<p>${body.slice(0,tail.index)}<span class="sentence-end">${tail[0]}${ref}</span></p>`;
  return `<p>${body}${ref}</p>`
 }

function nodePage(n){
 const s=sysFor(n), sections=data.profiles[n.id]||[], near=adj.get(n.id);
 const models={'blood-hb':'hb','blood-hbb':'hb','kidney-aqp2':'aqp','kidney-structure':'aqp','immune-structure':'ige','sense-rhodopsin':'rho','sense-rpe65':'rpe','heart-output':'pump','heart-echo':'pump','heart-starling':'pump','blood-anemia':'air','blood-oxygen':'air','blood-delivery':'air'};
 const model=models[n.id], calc=['pump','air'].includes(model);
 const ps=data.paths.filter(p=>p.ids.includes(n.id));
 const book=list.filter(x=>x.system===s.id), pos=book.indexOf(n);
 const neighbor=(x,back)=>x?`<a href="#node/${x.id}">${back?I('left',15):''}${esc(x.name)}${back?'':I('next',15)}</a>`:'<span></span>';
 const all=unique([...n.refs,...sections.flatMap(p=>p.refs)]);
 const mentioned=new Set();
 function para(value,ids=[]){
  let body=n.personal?esc(value):typeset(value);
  // Only trusted cross-references can generate internal links. Notes stay plain text.
  if(!n.personal)for(const [term,id] of Object.entries(n.mentions||{})){
   if(!nodes.has(id)||mentioned.has(id)||!body.includes(esc(term)))continue;
   body=body.replace(esc(term),()=>`<a href="#node/${id}">${esc(term)}</a>`);mentioned.add(id)
  }
   return paragraph(body,citeMark(ids,all))
 }
 function section(p){
  const paras=p.text.split('\n').filter(Boolean);
  return `<section class="profile"><h2>${esc(p.title)}</h2><div class="prose">${paras.map((t,i)=>para(t,i===paras.length-1?p.refs:[])).join('')}</div></section>`
 }
 main.innerHTML=`<article class="paper">
  <div class="topline">${crumbs([[s.name,'#system/'+s.id],[catName(n)]])}
   <span class="spacer"></span>${n.personal?btn('edit','pen','编辑个人条目',`data-id="${n.id}"`):''}${savedBtn(n.id)}${btn('copy','link','复制条目链接')}</div>
  <h1>${esc(n.name)}</h1>${n.en?`<div class="en" lang="en">${esc(n.en)}</div>`:''}
  <div class="prose intro">${n.personal||n.system!=='heart'?para(n.summary):''}${n.body.map((p,i)=>para(p,i===n.body.length-1?n.refs:[])).join('')}</div>
  ${sections.map(section).join('')}
  ${calc?`<details class="extra"><summary>${model==='pump'?'心排血量试算':'氧输送量试算'}</summary><div id="model"></div></details>`:model?'<div id="model"></div>':''}
  ${personRef(n)}${linkedViews(n)}${citations(all)}
  ${near.length?`<details class="extra related"><summary>相关条目 · ${neighborIds(n.id).length}</summary>
    ${near.map(e=>directed(e,n.id)).join('')}<a class="networklink" href="#graph/${n.id}">查看知识网络 ${I('right',16)}</a>
    ${ps.map(p=>`<a class="along" href="#topic/${p.id}">专题 · ${esc(p.name)}${I('next',14)}</a>`).join('')}</details>`:''}
  <details class="extra personalnote" ${me.notes[n.id]?'open':''}><summary>个人笔记</summary>
   <textarea id="note" rows="4" maxlength="16000" placeholder="补充内容或页码">${esc(me.notes[n.id])}</textarea>
   <div class="notebar"><span id="notestate">${me.notes[n.id]?'已保存在此浏览器':'仅保存在当前浏览器'}</span><button class="linkbtn" data-act="export">导出个人资料</button></div></details>
  <nav class="paging" aria-label="相邻条目">${neighbor(book[pos-1],true)}${neighbor(book[pos+1],false)}</nav>
 </article>`;
 if(model)cleanup=window.medModel($('#model'),model,I);
 if(sections.length)mountOutline(n,sections);
}

// Long readings keep a single outline. Place it with the chapter list on small screens.
function mountOutline(n,sections){
 const outline=document.createElement('nav');
 outline.className='outline';
 outline.setAttribute('aria-label','本文目录');
 const targets=[...main.querySelectorAll('.profile h2')];
 const sources=main.querySelector('.paper>.citations');
 const anchor=(key,title)=>`<a href="#node/${n.id}/${key}">${esc(title)}</a>`;
 outline.innerHTML=`<strong>${I('list',17)}本文目录</strong><div>${sections.map((s,i)=>anchor('s'+(i+1),s.title)).join('')}${sources?anchor('refs','参考资料'):''}</div>`;
 if(sources)targets.push(sources.querySelector('summary'));
 const links=[...outline.querySelectorAll('a')];
 const compact=matchMedia('(max-width:1160px)');
 function place(){
  if(compact.matches)side.querySelector('.chapters [aria-current="page"]').after(outline);
  else main.append(outline);
  revealSelection();
 }
 let task=0,selected=-1;
 function follow(){
  task=0;
  const edge=$('#top').getBoundingClientRect().bottom+60;
  let next=-1;
  const bottom=window.scrollY>0 && window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
  targets.forEach((target,i)=>{
   const y=target.getBoundingClientRect().top;
   if((i<sections.length||sources?.open)&&(y<=edge||(bottom&&y<innerHeight)))next=i;
  });
  if(selected===next)return;
  links[selected]?.removeAttribute('aria-current');
  links[next]?.setAttribute('aria-current','location');
  selected=next
 }
 function queue(){if(!task)task=requestAnimationFrame(follow)}
 const resize=new ResizeObserver(queue);
 resize.observe(main.querySelector('.paper'));
 place();compact.addEventListener('change',place);window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);
 ctx.jump=key=>{
  const index=/^s[1-9]\d*$/.test(key)?Number(key.slice(1))-1:-1;
  const target=key==='refs'?sources?.querySelector('summary'):index>=0&&index<sections.length?targets[index]:null;
  if(target){
   if(key==='refs')sources.open=true;
   if(target.tagName==='H2')target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
  }else{window.scrollTo(0,0);main.focus({preventScroll:true})}
  queue()
 };
 const disposeModel=cleanup;
 cleanup=()=>{
  disposeModel();resize.disconnect();cancelAnimationFrame(task);
  compact.removeEventListener('change',place);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);
 };
}

function heading(title,intro,action='',extra=''){
 return `<div class="pagehead ${extra}"><div><h1>${title}</h1><p>${intro}</p></div>${action}</div>`
}
function routeBetween(a,b){
 const q=[a], prev=new Map([[a,null]]);
 for(let i=0;i<q.length&&!prev.has(b);i++)for(const k of neighborIds(q[i]))if(!prev.has(k)){prev.set(k,q[i]);q.push(k)}
 if(!prev.has(b))return[];
 const res=[];for(let x=b;x;x=prev.get(x))res.unshift(x);return res
}
function edgeBetween(a,b){return adj.get(a).find(e=>e.a===a&&e.b===b)||adj.get(a).find(e=>e.a===b&&e.b===a)}
function nodeSelect(name,k,empty=false){
 return `<select name="${name}" aria-label="${name==='from'?'起点条目':name==='to'?'终点条目':'关联条目'}">${empty?'<option value="">仅看相邻条目</option>':''}${data.systems.map(s=>`<optgroup label="${s.name}">${list.filter(n=>n.system===s.id).map(n=>`<option value="${n.id}" ${k===n.id?'selected':''}>${esc(n.name)}</option>`).join('')}</optgroup>`).join('')}</select>`
}
function graph(n,b){
 const wantPath=b&&n.id!==b.id, ids=wantPath?routeBetween(n.id,b.id):[n.id,...neighborIds(n.id)];
 const rel=wantPath?ids.slice(1).map((id,i)=>edgeBetween(ids[i],id)):adj.get(n.id);
 const catsHere=unique(ids.map(i=>nodes.get(i).cat));
 const note=wantPath?'按相邻关系显示最短连接。每条关系保留原来的方向，阅读顺序不代表因果方向。':'点击外围条目可将它移到中心。选择终点，查看两个条目之间的联系。';
 main.innerHTML=`${crumbs([['系统全图','#network'],['条目关联']])}${heading('知识网络',note,`<button class="secondary" data-act="search">${I('find',17)}查找条目</button>`)}
 <form id="graphform" class="graphform card"><label><b>起点</b>${nodeSelect('from',n.id)}</label>${btn('swap','right','交换起点和终点',wantPath?'':'disabled','plain',18)}
 <label><b>终点</b>${nodeSelect('to',wantPath?b.id:'',true)}</label><button type="submit" class="primary">${I('route',17)}查看关联</button></form>
 <div class="netlayout"><div class="leftnetwork"><section class="card graphpad">
 <div class="secthead"><h2>${wantPath?'关联路径':'条目关系'} <small>${rel.length} 条</small></h2>${wantPath?`<a href="#graph/${n.id}" class="linkbtn">返回局部网络</a>`:`<a href="#node/${n.id}" class="linkbtn">阅读中心条目 ${I('next',14)}</a>`}</div>
 ${wantPath?pathFlow(ids):localGraph(ids)}
 <div class="legend">${catsHere.map(c=>`<span style="${catStyle(c)}">${CAT[c][0]}</span>`).join('')}</div></section>
 <div class="card compact"><h2>跨系统关联</h2><div class="jumpgrid">${edges.filter(e=>nodes.get(e.a)?.system!==nodes.get(e.b)?.system).sort((a,b)=>Number([b.a,b.b].includes(n.id))-Number([a.a,a.b].includes(n.id))).map(e=>`<a href="#graph/${e.a}/${e.b}">${esc(nodes.get(e.a).name)} ${I('right',13)} ${esc(nodes.get(e.b).name)}</a>`).join('')}</div></div>
 </div><section class="card compact graphright"><h2>${wantPath?'逐段解读':'关联说明'}</h2><a href="#node/${n.id}" class="networklink">${esc(n.name)} ${I('book',17)}</a>
 ${rel.map(e=>directed(e,n.id)).join('')||'<p>暂未建立关联。</p>'}</section></div>`;
}
function pathFlow(ids){
 if(!ids.length)return none('这两个条目之间尚无路径');
 return `<div class="flow">${ids.map((id,i)=>{
  const n=nodes.get(id),e=i?edgeBetween(ids[i-1],id):null;
  return `${e?`<span class="flow-edge">${I('down',19,e.a===id?'up':'')}${esc(e.r)}</span>`:''}<a href="#node/${id}">${ico(n)}<span><small>${sysFor(n).name}</small>${esc(n.name)}</span>${I('next',17)}</a>`
 }).join('')}</div>`
}
function localGraph(ids){
 const mid=nodes.get(ids[0]), l=ids.length-1;
 let left=Math.ceil(l/2),count=Math.max(3,left),h=count*96+55,w=690;
 const pos=[{x:w/2,y:h/2}];
 for(let i=0;i<l;i++){
  const side=i<left?0:1, len=side?l-left:left,j=side?i-left:i,angle=len===1?0:(j/(len-1)-.5);
  pos.push({x:(side?1:-1)*(245-Math.pow(angle,2)*50)+w/2,y:h/2+angle*(h-116)})
 }
 const points=ids.map((id,i)=>{
   const n=nodes.get(id),p=pos[i];
   return `<a href="#${i?'graph':'node'}/${id}" style="left:${p.x/w*100}%;top:${p.y/h*100}%;${catStyle(n.cat)}" class="graph-item ${!i?'center':''}" title="${esc(n.name)}"><small>${sysFor(n).name}</small><b>${esc(n.name)}</b></a>`
 });
 const lines=pos.slice(1).map((p,i)=>{
  const e=edgeBetween(mid.id,ids[i+1]);let a=pos[0],b=p;
  if(e.a!==mid.id)[a,b]=[b,a];
  let txt=esc(e.r),tt=txt.length>6?'':txt;
  const x=p.x*.53+pos[0].x*.47,y=p.y*.53+pos[0].y*.47;
  return `<path d="M${a.x} ${a.y}L${x} ${y}L${b.x} ${b.y}" fill="none" stroke="#9caeab" stroke-width="1.5" marker-mid="url(#dest)"/><text x="${x}" y="${y+(p.y>pos[0].y+1?18:-12)}" class="svg-relation" text-anchor="middle">${tt}</text>`
 });
 return `<div class="graph-frame"><div class="graph-zone" style="height:${h}px"><svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="dest" orient="auto" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7"><path fill="#688ac4" d="M0 0 10 5 0 10Z"/></marker></defs>${lines.join('')}</svg>${points.join('')}</div></div>`
}
function topics(){
 main.innerHTML=`${heading('专题研读','沿结构、功能和病理机制之间的联系逐篇阅读。')}
 <a class="topic-series" href="${series.path}">水通道蛋白专题 · ${series.chapters.length} 篇 ${I('next',14)}</a>
 <div class="topic-grid">${data.paths.map((p,i)=>{
 const n=nodes.get(p.ids[0]),ss=unique(p.ids.map(id=>nodes.get(id).system)),done=p.ids.filter(i=>me.done.includes(i)).length;
 return `<a class="card topic" href="#topic/${p.id}"><div class="aplate">${ss.slice(0,3).map(s=>art(s)).join('')}<span>专题 ${String(i+1).padStart(2,'0')}</span></div><h2>${p.name}</h2><p>${p.summary}</p><div class="topicfoot"><span>${done?'已读 '+done+' / ':''}${p.ids.length} 篇</span>${I('right',18)}</div></a>`
 }).join('')}</div>`;
}
function topic(p){
 const qs=unique(p.ids.map(id=>nodes.get(id).system)).map(id=>question(systems.get(id)));
 main.innerHTML=`${crumbs([['专题研读','#topics'],[p.name]])}${heading(p.name,p.summary)}
 <div class="reader-layout"><div class="card steps"><div class="secthead"><h2>阅读顺序</h2><small>已读 ${p.ids.filter(id=>me.done.includes(id)).length} / ${p.ids.length}</small></div>
 ${p.ids.map((id,i)=>{
 const n=nodes.get(id),prev=i?edgeBetween(p.ids[i-1],id):null,done=me.done.includes(id);
 return `${prev?`<div class="pass">${esc(prev.note)}</div>`:''}<div class="step"><button data-act="done" class="stepno" data-id="${id}" aria-pressed="${done}" title="${done?'取消已读':'标记已读'}" aria-label="${done?'取消已读':'标记已读'} · ${esc(n.name)}">${done?I('check',18):String(i+1).padStart(2,'0')}</button><a href="#node/${id}"><h3>${esc(n.name)}</h3><p>${esc(n.summary)}</p></a><a class="plain" href="#node/${id}" title="阅读条目" aria-label="阅读${esc(n.name)}">${I('next',17)}</a></div>`
 }).join('')}</div><div class="rightside">${qs.join('')}</div></div>`;
}

const sysOptions=Object.fromEntries(data.systems.map(s=>[s.id,s.name]));
function refNodes(k){
 const ids=data.nodes.filter(n=>n.refs.includes(k)).map(n=>n.id);
 for(let e of data.edges)if(e.ref===k)ids.push(e.a,e.b);
 for(let [i,profiles] of Object.entries(data.profiles))if(profiles.some(p=>p.refs.includes(k)))ids.push(i);
 return unique(ids).map(i=>nodes.get(i))
}
const booklist=[...new Map(data.sources.map(r=>[r.url,r])).values()];
function groupSources(arr){
 const seen=new Map();
 for(let r of arr){
  if(seen.has(r.url)){const x=seen.get(r.url);x.where+='。'+r.where;x.ids.push(r.id)}
  else seen.set(r.url,{...r,ids:[r.id]})
 }
 return [...seen.values()]
}
function library(){
 const localHint=zLocal?'<p class="binding">已关联本机 <a class="out" href="zotero://select/library/collections/'+zLocal.collection+'">Zotero · 医学图谱</a>。在下方可打开书目、PDF 或结构文件。</p>':'';
 const groups=unique(data.sources.map(r=>r.kind));
 main.innerHTML=`${heading('文献库',`共 ${booklist.length} 项来源。按器官系统或资料类型筛选，可导出 RIS 文件并导入 Zotero。`,`<button class="primary" data-act="risall">${I('export',17)}导出 RIS</button>`)}
 ${localHint}<section class="card booklist"><div class="filters">
 <label class="query">${I('find',18)}<input type="search" id="refquery" placeholder="检索题名、作者、DOI、PMID" aria-label="检索文献"></label>
 ${select('id="refsystem"','按系统筛选',{all:'全部系统',...sysOptions},'all')}
 ${select('id="refkind"','按资料类型筛选',{all:'全部类型',...Object.fromEntries(groups.map(k=>[k,k]))},'all')}
 </div>
 <div class="formatfilter"><label><input id="pdfonly" type="checkbox">仅显示${zLocal?'有本机 PDF':'有公开 PDF'} 的资料</label><span>可查阅 ${booklist.filter(hasPDF).length} 份 PDF</span></div>
 <div id="refresults"></div></section>`;showRefs()
}
function refMatch(r,q){return norm([r.title,r.author,r.where,r.pmid,r.doi,r.year,r.kind,r.url,r.journal,r.isbn,...(r.creators||[])].join(' ')).includes(q)}
function showRefs(){
 const sys=$('#refsystem').value,kind=$('#refkind').value,q=norm($('#refquery').value);
 const pdfOnly=$('#pdfonly').checked;
 const items=data.sources.filter(r=>(!pdfOnly||hasPDF(r))&&(kind==='all'||r.kind===kind)&&(!q||refMatch(r,q))&&(sys==='all'||refNodes(r.id).some(n=>n.system===sys)||angles.some(v=>v.system===sys&&v.sources.includes(r.id))));
 ctx.visible=groupSources(items);
 $('#refresults').innerHTML=`<div class="resultstat" role="status">${ctx.visible.length} 项来源 <span>${items.length} 处引文定位</span></div>${ctx.visible.map(r=>refCard(r)).join('')||none('没有匹配的文献','可尝试缩短检索词或更新筛选范围。')}`;
 $('[data-act=risall]').disabled=!ctx.visible.length
}
function download(name,value,type){
 const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function exportRIS(rows){
 const records=groupSources(rows).map(r=>{
  const type=r.isbn?'BOOK':r.journal?'JOUR':'ELEC';
  const pages=String(r.pages||'').match(/^([a-zA-Z]*[0-9]+)[–-]([a-zA-Z]*[0-9]+)$/);
  const book=r.isbn==='9780323478816'?['6','Elsevier']:r.isbn==='9781496367617'?['7','Wolters Kluwer']:[];
  const data=[['TY',type],['TI',r.title],...(r.creators||[r.author]).map(v=>['AU',v]),['PY',r.year],['JO',r.journal],['VL',r.volume],['IS',r.issue],['SP',pages?pages[1]:r.pages],['EP',pages?.[2]],['ET',book[0]],['PB',book[1]],['DO',r.doi],['SN',r.isbn],['UR',r.url],['L1',r.pdf?.url],['KW','医学图谱'],['KW',r.kind],['N1',r.where]];
  return data.filter(p=>p[1]).map(([k,v])=>k+'  - '+String(v).replace(/[\r\n]+/g,' ')).join('\r\n')+'\r\nER  - \r\n'
 });download('medical-atlas-'+(rows.length===1?rows[0].id:rows.length)+'.ris',records.join('\r\n'),'application/x-research-info-systems;charset=utf-8');toast('已导出 '+records.length+' 项书目')
}
function showModal(html,kind='standard',focus=''){
 if(modal.open)modal.close();
 modal.className=kind;modal.innerHTML=html;modal.showModal();
 document.body.classList.add('dialog-open');(focus?modal.querySelector(focus):null)?.focus();
}
function closeModal(){
 if(modal.open)modal.close();document.body.classList.remove('dialog-open')
}
const dialogHeader=title=>`<div class="dialog-bar"><h2 id="overlay-label">${esc(title)}</h2>${btn('close','close','关闭')}</div>`;
function used(k){
 const r=refs.get(k),ns=unique(data.sources.filter(x=>x.url===r.url).flatMap(x=>refNodes(x.id).map(n=>n.id)));
 const referenced=angles.filter(v=>v.sources.some(id=>refs.get(id).url===r.url));
 const contexts=referenced.length?`<nav class="view-links" aria-label="引用这份资料的文章">${angleLinks(referenced)}</nav>`:'';
 showModal(`${dialogHeader('引用位置 · '+(ns.length+referenced.length))}<div class="inside">${refCard(r,true)}${contexts}${ns.map(k=>row(nodes.get(k),true)).join('')}</div>`)
}
function searchBox(start=''){
 showModal(`<div class="search-head">${I('find',22)}<input type="search" id="omni" autocomplete="off" aria-label="搜索正文、条目或文献" placeholder="输入中文、英文、缩写或文献标识" value="${esc(start)}"><button class="key" data-act="close">Esc</button></div>
 <h2 class="sr" id="overlay-label">全站检索</h2><div id="omni-results"></div><div class="keyline"><span>↑ ↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></div>`,'search-modal','#omni');
 search(start)
}
function search(t){
 const query=norm(t),root=$('#omni-results');
 const rank=n=>{
 const a=[n.name,n.en,...n.aliases].map(norm);
 if(a.includes(query))return 1;
 if(a.some(v=>v.startsWith(query)))return 2;
 if(a.some(v=>v.includes(query)))return 3;
 if(norm([catName(n),sysFor(n).name,n.summary].join('')).includes(query))return 4;
 if(norm([n.body.join(''),me.notes[n.id],...(data.profiles[n.id]||[]).map(p=>p.title+p.text)].join('')).includes(query))return 5;
 return Infinity
 };
 const found=query?list.map(n=>[n,rank(n)]).filter(x=>x[1]<Infinity).sort((a,b)=>a[1]-b[1]).map(x=>x[0]):['blood-hb','heart-output','kidney-aqp2','endo-insulin','sense-rhodopsin'].map(k=>nodes.get(k));
 const rs=query?groupSources(data.sources.filter(r=>refMatch(r,query))):[];
 const ss=query?data.systems.filter(s=>norm(s.name+s.en).includes(query)):[];
 const ts=query?window.MEDICAL_THEMES.filter(t=>norm(t.name+t.intro+t.body.join('')).includes(query)):[];
 const ps=query?data.paths.filter(p=>norm(p.name+p.summary).includes(query)):[];
 const relevant=query?stories.filter(v=>v.keywords.includes(query)):stories.slice(0,3);
 const seriesHit=query&&['水通道','水通道蛋白','水通道蛋白专题','aquaporin','aquaporins','aqp'].some(q=>q===query);
 const headline=v=>!query||norm(v.title).includes(query);
 const matches=relevant.filter(headline),within=relevant.filter(v=>!headline(v));
 const item=(href,icon,name,info)=>`<a class="hit" href="${href}">${icon}<div><h3>${esc(name)}</h3><p>${esc(info)}</p></div>${I('next',15)}</a>`;
 const result=v=>item(v.href,I('book'),v.title,systems.get(v.system).name);
 root.innerHTML=[
  seriesHit?item(series.path,I('book'),series.title+'专题',series.chapters.length+' 篇 · 发现、演化、结构与器官功能'):'',
  matches.length?'<h4>文章</h4>':'',matches.map(result).join(''),
  ss.length?'<h4>器官系统</h4>':'',ss.map(s=>item('#system/'+s.id,art(s.id),s.name,s.en)).join(''),
  found.length?`<h4>${query?'条目 · '+found.length:'推荐条目'}</h4>`:'',
  found.map(n=>item('#node/'+n.id,ico(n),n.name,[sysFor(n).name,n.en].filter(Boolean).join(' · '))).join(''),
  within.length?'<h4>文章正文</h4>':'',within.map(result).join(''),
  ts.length?'<h4>共同机制</h4>':'',ts.map(t=>item('#theme/'+t.id,I('layers'),t.name,t.intro)).join(''),
  ps.length?'<h4>专题研读</h4>':'',ps.map(p=>item('#topic/'+p.id,I('book'),p.name,p.summary)).join(''),
  rs.length?'<h4>文献与数据</h4>':'',rs.map(r=>`<button class="hit" data-act="used" data-id="${r.id}">${I('library')}<div><h3>${esc(r.title)}</h3><p>${esc(r.author)} · ${esc(r.year||r.kind)}</p></div>${I('next',15)}</button>`).join('')
 ].join('')||none('没有找到对应内容','可尝试英文缩写，或缩短检索词。');
 root.scrollTop=0;ctx.hit=0;root.querySelector('.hit')?.classList.add('focus')
}
function personal(isSaved){
 const items=isSaved?me.saved.map(i=>nodes.get(i)).filter(Boolean):me.custom;
 main.innerHTML=`${heading(isSaved?'我的收藏':'我的条目',isSaved?'已收藏的条目保存在此浏览器，可随个人资料一同导出。':'在已有图谱上补充条目、交叉引用和读书笔记。新增内容仅保存在当前浏览器中。',`<button class="primary" data-act="add">${I('plus',17)}添加条目</button>`)}
 <div class="reader-layout"><div class="card entries"><div class="secthead"><h2>${isSaved?'已收藏':'个人条目'} <small>${items.length}</small></h2></div>
 ${items.length?items.map(n=>row(n,true)).join(''):none(isSaved?'尚无收藏':'尚未添加个人条目',isSaved?'点击条目旁的书签图标即可收藏。':'可从自己的读书笔记开始，关联一个相关的医学条目。',isSaved?'<a href="#system/heart" class="linkbtn">浏览知识条目</a>':'<button class="linkbtn" data-act="add">添加第一条</button>')}</div>
 <div class="rightside"><section class="card compact"><h2>个人资料备份</h2>
 <p>JSON 备份包括个人条目、关联、笔记、收藏与阅读进度。换浏览器或清理网站数据前，请先导出。</p>
 <div class="wrap"><button class="secondary" data-act="export">${I('export',16)}导出备份</button><button class="secondary" data-act="import">${I('import',16)}导入备份</button></div></section>
 <section class="card compact"><h2>我的笔记 <small>${Object.keys(me.notes).length}</small></h2>${Object.keys(me.notes).filter(k=>nodes.has(k)).map(k=>`<a class="along" href="#node/${k}">${esc(nodes.get(k).name)} ${I('next',15)}</a>`).join('')||'<p>打开知识条目，在文末写下笔记。</p>'}</section></div></div>`
}

function validateBackup(x){
 if(!x||x.version!==1||!['custom','saved','done'].every(k=>Array.isArray(x[k]))||!x.notes||typeof x.notes!=='object'||x.custom.length>5000)throw Error('不是医学图谱的个人资料备份');
 const base=new Set(data.nodes.map(n=>n.id));
 const str=(a,max,need=false)=>{if(typeof a!=='string'||a.length>max||need&&!a.trim())throw Error('备份内容格式有误');return a.trim()};
 const arr=(a,max)=>{if(!Array.isArray(a)||a.length>max)throw Error('备份数据不完整');return a};
 const map=x.custom.map(v=>{
  if(!v||base.has(v.id)||typeof v.id!=='string'||!/^own-[a-z0-9-]{6,70}$/.test(v.id)||!systems.has(v.system)||!Object.hasOwn(CAT,v.cat))throw Error('条目编号或分类不正确');
  base.add(v.id);return v
 });
 const custom=map.map(v=>{
  if(v.source&&!safeURL(v.source))throw Error('资料地址须以 http 或 https 开头');
  const links=arr(v.links,30).map(e=>{
   if(!base.has(e.id)||e.id===v.id)throw Error('找不到被关联的条目');
   return {id:e.id,r:str(e.r,24,true),note:str(e.note,400)}
  });
  if(!links.length||!v.body.length)throw Error('条目内容或关联缺失');
  return {id:v.id,personal:true,system:v.system,cat:v.cat,lens:v.cat==='custom'?str(v.lens,20,true):'',name:str(v.name,60,true),en:str(v.en,130),summary:str(v.summary,280,true),body:arr(v.body,150).map(s=>str(s,20000,true)),aliases:arr(v.aliases,36).map(a=>str(a,90)),refs:[],source:str(v.source,1500),links}
 });
 const notes={};for(const [k,v] of Object.entries(x.notes))if(base.has(k)&&str(v,16000))notes[k]=v;
 return {version:1,notes,custom,saved:unique(x.saved.filter(k=>base.has(k))),done:unique(x.done.filter(k=>base.has(k)))}
}
function editForm(n=null){
 const f=route==='node'?nodes.get(params[0]):null,s=systems.get(n?.system||active),v=n||{cat:'anatomy',system:s.id,links:[{id:f?.id||s.focus,r:'',note:''}]};
 function linkFields(e,i){return `<fieldset class="linkform"><div><b>关联 ${i+1}</b>${i?btn('droplink','close','移除此关联'):'<span>由新条目指向已有条目</span>'}</div>
 <div class="formpair"><label>关系<input name="relation" required maxlength="24" value="${esc(e.r)}" placeholder="例如 抑制、分泌、组成"></label><label>目标条目${nodeSelect('target',e.id)}</label></div>
 <label>关联依据<input name="why" maxlength="400" value="${esc(e.note)}" placeholder="记录证据、适用条件或原文页码"></label></fieldset>`}
 showModal(`${dialogHeader(n?'编辑个人条目':'添加知识条目')}<form id="newnode" data-id="${n?.id||''}">
 <div class="inside">
 <div class="formpair"><label>条目名称<input name="name" maxlength="60" required placeholder="例如 心肌肌钙蛋白" value="${esc(v.name)}"></label><label>英文名称<input maxlength="130" name="en" value="${esc(v.en)}"></label></div>
 <div class="formpair"><label>器官系统<select name="system">${options(sysOptions,v.system)}</select></label><label>学科分类<select name="cat">${options(Object.fromEntries(Object.entries(CAT).map(([k,c])=>[k,c[0]])),v.cat)}</select></label></div>
 <label id="lensrow" ${v.cat==='custom'?'':'hidden'}>自定义学科<input name="lens" maxlength="20" value="${esc(v.lens)}" placeholder="例如 结构生物学"></label>
 <label>别名或缩写<input name="aliases" maxlength="480" value="${esc(v.aliases?.join('、'))}" placeholder="多个名称用顿号隔开"></label>
 <label>摘要<input name="summary" maxlength="280" required value="${esc(v.summary)}" placeholder="概述最重要的知识点"></label>
 <label>正文<textarea name="body" rows="5" required maxlength="20000" placeholder="分段记录结构、功能或证据">${esc(v.body?.join('\n\n'))}</textarea></label>
 <label>资料链接<input name="source" type="url" maxlength="1500" value="${esc(v.source)}" placeholder="https://doi.org/…"></label>
 <div id="links">${v.links.map(linkFields).join('')}</div>
 <button type="button" class="linkbtn" data-act="addlink">${I('plus',16)}增加关联</button>
 </div><div class="dialog-foot"><span id="feedback" role="status">条目仅保存在此浏览器。</span><button type="button" class="secondary" data-act="close">取消</button><button class="primary" type="submit">保存条目</button></div></form>`,'editor','input[name=name]');
 ctx.addLink=()=>{
  const count=$$('.linkform').length;
  if(count>=30)return;
  $('#links').insertAdjacentHTML('beforeend',linkFields({id:s.focus},count));$('.linkform:last-child input').focus();
 }
}
function saveNode(form){
 try{
 const f=new FormData(form),get=k=>String(f.get(k)||'').trim(),id=form.dataset.id||'own-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 const v={id,system:get('system'),cat:get('cat'),lens:get('lens'),name:get('name'),en:get('en'),summary:get('summary'),aliases:get('aliases').split(/[,，、;；]/).map(a=>a.trim()).filter(Boolean),body:get('body').split(/\n+/).map(a=>a.trim()).filter(Boolean),source:get('source'),links:f.getAll('target').map((t,i)=>({id:t,r:f.getAll('relation')[i].trim(),note:f.getAll('why')[i].trim()}))};
 if(!v.name||!v.summary||!v.body.length)throw Error('请填写条目名称、摘要和正文');
 if(v.cat==='custom'&&!v.lens)throw Error('请填写学科名称');
 if(list.some(n=>n.system===v.system&&n.id!==id&&norm(n.name)===norm(v.name)))throw Error('本系统已有同名条目');
 if(v.links.some(l=>l.id===id))throw Error('请选择其他条目建立关联');
 me=validateBackup({...me,custom:[v,...me.custom.filter(n=>n.id!==id)]});reindex();remember('个人条目已保存');closeModal();currentCat='all';go('#node/'+id);
 }catch(err){$('#feedback').textContent=err.message;$('#feedback').classList.add('warning')}
}
async function restore(file){
 if(!file)return;
 try{
  if(file.size>8e6)throw Error('备份文件超过 8 MB');
  const x=validateBackup(JSON.parse(await file.text())),more=x.custom.filter(n=>!nodes.has(n.id));
  const nNotes=Object.keys(x.notes).filter(k=>!me.notes[k]).length;
  ctx.toMerge=validateBackup({version:1,custom:[...me.custom,...more],saved:unique([...me.saved,...x.saved]),done:unique([...me.done,...x.done]),notes:{...x.notes,...me.notes}});
  showModal(`${dialogHeader('合并个人资料')}<div class="inside"><p>将增加 ${more.length} 个个人条目、${nNotes} 条笔记、${ctx.toMerge.saved.length-me.saved.length} 个收藏和 ${ctx.toMerge.done.length-me.done.length} 个已读标记。编号重复时保留当前浏览器的内容。</p></div><div class="dialog-foot"><button class="secondary" data-act="close">取消</button><button class="primary" data-act="merge">确认合并</button></div>`)
 }catch{toast('无法导入。请使用医学图谱导出的有效 JSON 备份。')}
}
function about(){
 main.innerHTML=`${heading('关于医学图谱','Medical Atlas')}
 <article class="card paper about"><h2>阅读和查阅</h2><p><a href="#feed">首页</a>摘录每篇文章的开头。点开一篇，可以沿正文中的链接查阅术语、实验和文献，也可以在篇末接着读。例如，从<a href="#system/heart/evolution">缅甸蟒的心室测压</a>读到<a href="#system/heart/development">人胚的室间孔</a>，或到<a href="#system/lung/comparison">鱼鳔里找肺表面活性蛋白</a>。左侧目录可按器官系统筛选，各系统的「条目索引」保留了原有的分科资料。</p>
 <p>在<a href="#subject">学科索引</a>中可按学科浏览条目，比较不同器官的共同机制。在<a href="#graph/lung-exchange/blood-delivery">知识网络</a>中选择起点和终点，可查询相邻概念之间的最短路径。箭头旁的文字说明具体关系。结构归属、实验测量、群体关联与机制证据需要分别理解。<a href="#topics">专题研读</a>按问题组织阅读顺序。各系统思考题为自拟练习。</p>
 <h2>文献与资料</h2><p>条目下方列出书刊、研究、数据库记录或药品说明书，尽可能定位到具体章节、图表和摘要。<a href="#library">文献库</a>按原始链接合并同一版本中的不同章节，可筛选并导出 RIS。将文件导入 Zotero 后即可在本地管理书目。网站不读取个人文库。</p>
 <p><a href="#node/blood-hb">血红蛋白模型</a>采用公开的 ${linked(refs.get('pdb2').url,'2HHB')} 和 ${linked(refs.get('pdb1').url,'1HHO')} 坐标。另可观察<a href="#node/kidney-structure">人水通道蛋白 2</a>、<a href="#node/immune-structure">IgE 受体复合物</a>、<a href="#node/sense-rhodopsin">视紫红质</a>和<a href="#node/sense-rpe65">RPE65</a>的实验结构。模型以相邻 Cα 原子的连线表示主链，仅标示部分配体。生理计算采用教学示例，药物部分讨论研究证据，不提供个人诊疗方案。</p>
 <h2>如何补充</h2><p>在任一条目页点击「添加条目」可把新知识与当前条目连接。学科支持自定义，个人资料保存在当前浏览器的本地存储中。前往<a href="#personal">我的条目</a>可导出、合并备份。公共条目由 ${linked('https://github.com/Forest1207/medical-atlas','GitHub 仓库')}维护。</p></article>`
}

function toggleMenu(show){
 const trigger=$('[data-act=menu]');
 const wasOpen=document.body.classList.contains('menu-open');
 document.body.classList.toggle('menu-open',show);$('#scrim').hidden=!show;
 trigger?.setAttribute('aria-expanded',String(show));
 main.inert=show;$('#top').inert=show;
 if(show){
  revealSelection();
  (side.querySelector('[aria-current="page"]')||side.querySelector('a'))?.focus({preventScroll:true});
 }else if(wasOpen)trigger?.focus({preventScroll:true})
}
matchMedia('(max-width:880px)').addEventListener('change',()=>toggleMenu(false));
// Save only the in-tab reading position, per visit. Opening the same article
// from another list starts it at the top, Back returns to the actual passage.
const positions=new Map();
let visit;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function enterPage(){
 const previous=visit;
 if(previous && main.classList.contains('reading-system')){
  previous.y=window.scrollY;
  previous.open=!!main.querySelector('.citations[open]');
  const focused=document.activeElement;
  previous.link=focused?.matches('main a[href]')?[...main.querySelectorAll('a')].indexOf(focused):-1;
 }
 let key=window.navigation?.currentEntry?.key||history.state?.atlasVisit;
 if(!key){
  key=String(performance.now())+'-'+positions.size;
  try{history.replaceState({atlasVisit:key},'')}catch{}
 }
 const existing=positions.get(key);
 visit=existing||{inside:!!previous};
 positions.set(key,visit);
 if(positions.size>300)positions.delete(positions.keys().next().value);
 return existing
}
function changePage(){
 const saved=enterPage();
 if(moveInArticle())return;
 render();
 if(!saved||!main.classList.contains('reading-system'))return;
 if(saved.open)main.querySelector('.citations')?.setAttribute('open','');
 if(saved.link>=0)main.querySelectorAll('a')[saved.link]?.focus({preventScroll:true});
 window.scrollTo(0,saved.y||0);
}

function moveInArticle(){
 const [page,id,anchor]=location.hash.slice(1).split('/');
 if(page!=='node'||route!=='node'||id!==params[0]||!ctx.jump)return false;
 params=[id,anchor];ctx.jump(anchor);return true
}
function go(h){if(location.hash===h)render();else location.hash=h}
function render(reset=true){
 cleanup();cleanup=()=>{};ctx={};toggleMenu(false);closeModal();
 const old=active;
 [route,...params]=location.hash.slice(1).split('/');route=route||'feed';
 const p=params[0],n=nodes.get(p),topicData=paths.get(p);
 if(route==='system'&&systems.has(p))active=p;
 if((route==='node'||route==='graph')&&n)active=n.system;
 if(old!==active)currentCat='all';
 nav();main.className='page-'+route.replace(/[^a-z]/g,'');
 if(route==='feed')storyList();
 else if(route==='series'&&p==='aquaporin'){main.classList.add('reading-system');main.innerHTML=series.menu()}
 else if(route==='system'&&(!p||systems.has(p)))home(systems.get(active));
 else if(route==='node'&&n)nodePage(n);
 else if(route==='graph'&&(!p||n))graph(n||nodes.get(systems.get(active).focus),nodes.get(params[1]));
 else if(route==='subject')subjects(p);
 else if(route==='theme'&&themes.has(p))themePage(themes.get(p));
 else if(route==='network')panorama(p);
 else if(route==='topics')topics();
 else if(route==='topic'&&topicData)topic(topicData);
 else if(route==='library')library();
 else if(['saved','personal'].includes(route))personal(route==='saved');
 else if(route==='about')about();
 else if(route==='main'){go('#feed');return}
 else main.innerHTML=none('本次访问找不到该条目','若是个人条目，请先在此浏览器导入对应的备份。','<a href="#feed" class="linkbtn">全部文章</a>');
 document.title=(main.querySelector('h1')?.textContent||'器官系统')+' · 医学图谱';
 if(reset){window.scrollTo(0,0);main.focus({preventScroll:true})}
 if(params[1]&&ctx.jump)ctx.jump(params[1]);
}
document.addEventListener('click',async ev=>{
 const t=ev.target,b=t.closest('[data-act]'),a=t.closest('a[href^="#"]');
 if(a&&a.classList.contains('skip')){ev.preventDefault();main.focus();return}
 if(a&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!ev.altKey){
  if(a.closest('.reading-end')&&route==='feed'){ev.preventDefault();window.scrollTo(0,0);main.focus({preventScroll:true});return}
  if(a.hasAttribute('data-return')&&visit.inside){ev.preventDefault();history.back();return}
  closeModal();toggleMenu(false);if(a.hasAttribute('data-system'))currentCat='all';
  if(a.getAttribute('href')===location.hash||(!location.hash&&a.hash==='#feed')){ev.preventDefault();if(!moveInArticle())render()}return
 }
 if(t===$('#scrim'))toggleMenu(false);
 if(t===modal){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeModal()}
 if(!b)return;
 const {act,id}=b.dataset;
 switch(act){
  case 'menu':toggleMenu(true);break;
  case 'closemenu':toggleMenu(false);break;
  case 'aq-image':series.enlarge(id);break;
  case 'aq-native':{
   const expanded=b.getAttribute('aria-pressed')!=='true', frame=b.closest('.aq-pan');
   const r=b.getBoundingClientRect(),pointer=ev.detail>0;
   const point=pointer?(ev.clientX-r.left)/r.width:.5;
   const fraction=pointer?(ev.clientY-r.top)/r.height:.5;
   const dialog=b.closest('dialog');
   b.setAttribute('aria-pressed',String(expanded));
   b.setAttribute('aria-label',expanded?'缩回图像':'放大图像');
   const after=b.getBoundingClientRect();
   frame.scrollLeft=point*after.width-(pointer?ev.clientX-frame.getBoundingClientRect().left:frame.clientWidth/2);
   dialog.scrollTop+=(after.top+after.height*fraction)-(r.top+r.height*fraction);
   break;
  }
  case 'aq-start':case 'aq-swap':case 'aq-balance':series.controls(act);break;
  case 'save': save(id);break;
  case 'search':searchBox();break;
  case 'close':closeModal();break;
  case 'cite':{
   const ids=b.dataset.refs.split(' ').filter(k=>refs.has(k));
   const pages=(b.dataset.pages||'').split(' ').map(Number);
   showModal(dialogHeader('本段参考资料')+'<div class="inside">'+ids.map((k,i)=>refCard(refs.get(k),true,pages[i])).join('')+'</div>');break
  }
  case 'ris':exportRIS([refs.get(id)]);break;
  case 'risall':exportRIS(ctx.visible);break;
  case 'used':used(id);break;
  case 'swap':{let a=$('[name=from]'),c=$('[name=to]');if(c.value)go('#graph/'+c.value+'/'+a.value);break}
  case 'done':me.done=me.done.includes(id)?me.done.filter(i=>i!==id):[...me.done,id];remember();render(false);break;
  case 'copy':
   if(zLocal&&!params[0]?.startsWith('own-')){const u='https://forest1207.github.io/medical-atlas/'+location.hash;try{await navigator.clipboard.writeText(u);toast('已复制对应的公开网站链接')}catch{showModal(dialogHeader('公开条目链接')+'<div class="inside">'+linked(u,u)+'</div>')}break}if(id?.startsWith('own-')||params[0]?.startsWith('own-'))toast('个人条目仅在本机可用，可导出 JSON 备份。');
   else {try{await navigator.clipboard.writeText(location.href);toast('条目链接已复制')}catch{showModal(dialogHeader('复制条目链接')+`<div class="inside"><input aria-label="条目链接" readonly value="${esc(location.href)}"></div>`);modal.querySelector('input').select()}}
   break;
  case 'add':editForm();break;
  case 'addlink':ctx.addLink?.();break;
  case 'droplink':b.closest('.linkform').remove();$$('.linkform b').forEach((btn,i)=>btn.textContent='关联 '+(i+1));break;
  case 'edit':if(nodes.get(id)?.personal)editForm(nodes.get(id));break;
  case 'export':download('medical-atlas-personal-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(me,null,2),'application/json;charset=utf-8');break;
  case 'import':$('#restore').click();break;
  case 'merge':if(ctx.toMerge){me=ctx.toMerge;reindex();remember('个人资料已合并');render()}break
 }
});
document.addEventListener('submit',ev=>{
 const f=ev.target;ev.preventDefault();
 if(f.id==='newnode')saveNode(f);
 if(f.id==='graphform'){
  const a=f.elements.from.value,b=f.elements.to.value;
  go('#graph/'+a+(b&&b!==a?'/'+b:''))
 }
});
document.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.id==='category'){currentCat=t.value;showGroup(systems.get(active));$('#category').focus({preventScroll:true})}
 if(t.id==='refsystem'||t.id==='refkind'||t.id==='pdfonly')showRefs();
 if(t.name==='cat')$('#lensrow').hidden=t.value!=='custom';
 if(t.name==='to'||t.name==='from')$('[data-act=swap]').disabled=!$('[name=to]').value;
 if(t.id==='restore'){restore(t.files[0]);t.value=''}
});
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='omni')search(t.value);
 if(t.id==='aq-concentration')series.refresh();
 if(t.id==='refquery')showRefs();
 if(t.id==='note'){
  if(t.value.trim())me.notes[params[0]]=t.value;else delete me.notes[params[0]];
  $('#notestate').textContent=remember()?'已保存在此浏览器':'请导出备份'
 }
});
document.addEventListener('keydown',ev=>{
 const t=ev.target;
 if(ev.isComposing)return;
 if(!modal.open&&((ev.key.toLowerCase()==='k'&&(ev.ctrlKey||ev.metaKey))||(ev.key==='/'&&!t.closest('input,textarea,select,[contenteditable]')))){
  ev.preventDefault();toggleMenu(false);searchBox();return
 }
 if(ev.key==='Escape'&&modal.open&&t.id==='omni'){ev.preventDefault();closeModal();return}
 if(ev.key==='Escape'&&!modal.open)toggleMenu(false);
 if(ev.key==='Tab'&&document.body.classList.contains('menu-open')){
  const controls=[...side.querySelectorAll('button,a,summary')].filter(x=>x.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(ev.shiftKey&&t===first){ev.preventDefault();last.focus()}
  if(!ev.shiftKey&&t===last){ev.preventDefault();first.focus()}
 }
 if(t.id==='omni'){
  const hits=$$('.hit');if(!hits.length)return;
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
   ev.preventDefault();hits[ctx.hit]?.classList.remove('focus');
   ctx.hit=(ctx.hit+(ev.key==='ArrowUp'?-1:1)+hits.length)%hits.length;
   hits[ctx.hit].classList.add('focus');hits[ctx.hit].scrollIntoView({block:'nearest'})
  }
  if(ev.key==='Enter'){ev.preventDefault();hits[ctx.hit]?.click()}
 }
});
modal.addEventListener('close',()=>{if(!modal.open){document.body.classList.remove('dialog-open');modal.innerHTML=''}});
window.addEventListener('hashchange',changePage);
window.addEventListener('storage',e=>{
 if(e.key!==storageKey||!e.newValue||modal.open)return;
 try{me=validateBackup(JSON.parse(e.newValue));reindex();if(document.activeElement?.id!=='note')render(false)}catch{}
});
const series=window.createAtlasSeries({byStory,esc,I,refs,citeMark,linked,dialogHeader,showModal});
enterPage();render();
})();

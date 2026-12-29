/* Node 18 or newer. Run from the repository root. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
function dataset(file,name){
 const src=read('docs/data/'+file+'.js'),prefix='window.'+name+' = ';
 assert(src.startsWith(prefix)&&src.trim().endsWith(';'));
 return JSON.parse(src.trim().slice(prefix.length,-1))
}
const {systems,nodes,edges,sources,profiles,paths}=dataset('atlas','MEDICAL_ATLAS');
const xyz=dataset('hemoglobin','HB_COORDS');
const categories='anatomy phys cell molecule path dev evo drug method'.split(' ');
const index=rows=>{
 const ids=rows.map(x=>x.id);
 for(let id of ids)assert(/^[a-z0-9][a-z0-9-]+$/.test(id),id);
 assert.equal(ids.length,new Set(ids).size,'duplicate id');
 return new Map(rows.map(x=>[x.id,x]))
};
const S=index(systems),N=index(nodes),R=index(sources),P=index(paths);
const linked=new Map(nodes.map(n=>[n.id,new Set()]));
const used=new Set();
function checkRefs(row){
 assert(Array.isArray(row.refs)&&row.refs.length);
 assert.equal(new Set(row.refs).size,row.refs.length,'duplicated citation');
 for(let ref of row.refs){assert(R.has(ref),String(ref));used.add(ref)}
}
for(let s of systems){
 assert.equal(N.get(s.focus).system,s.id);
 const full=nodes.filter(n=>n.system===s.id).map(n=>n.cat);
 assert(categories.every(c=>full.includes(c)),s.id+' categories');
 for(let key of ['name','en','question','intro','answer'])assert(s[key],s.id+' '+key);
 checkRefs(s)
}
for(let r of sources){
 assert.equal(new URL(r.url).protocol,'https:');
 for(let key of ['title','kind','author','where'])assert(r[key],r.id);
 if(r.doi)assert(/^10\.[0-9]{4,9}\/\S+$/i.test(r.doi),r.id);
}
for(let n of nodes){
 assert(S.has(n.system)&&categories.includes(n.cat)&&n.body.length>=2&&n.body.every(p=>p.trim()),n.id);
 assert(n.summary&&n.name&&n.en&&Array.isArray(n.aliases),n.id);
 checkRefs(n)
 const sections=profiles[n.id]||[];
 for(const part of sections)assert(part.title?.trim()&&part.text?.trim(),n.id+' empty section');
 const body=[...n.body,...sections.map(p=>p.text)].join('\n');
 for(const [phrase,id]of Object.entries(n.mentions||{})){
  assert(id!==n.id&&N.has(id)&&phrase.trim()&&body.includes(phrase),n.id+' invalid cross-reference '+phrase)
 }
}
const rels=new Set();
for(let e of edges){
 assert(e.a!==e.b&&N.has(e.a)&&N.has(e.b)&&R.has(e.ref)&&e.note&&e.r,JSON.stringify(e));
 const slug=[e.a,e.r,e.b].join('|');assert(!rels.has(slug),'duplicate '+slug);rels.add(slug);
 linked.get(e.a).add(e.b);linked.get(e.b).add(e.a);used.add(e.ref)
}
for(let [k,arr]of Object.entries(profiles)){assert(N.has(k));arr.forEach(checkRefs)}
for(let p of P.values()){
 assert(p.ids.length>=2&&p.ids.every(i=>N.has(i)),p.id);
 for(let i=1;i<p.ids.length;i++)assert(linked.get(p.ids[i-1]).has(p.ids[i]),p.id+' segment '+i);
}
const bfs=(ids)=>{
 const allow=new Set(ids),seen=new Set([ids[0]]);
 for(let i of seen)for(let n of linked.get(i))if(allow.has(n))seen.add(n);
 assert.equal(seen.size,ids.length,'disconnected graph '+ids[0])
};
bfs([...N.keys()]);
for(let s of S.keys())bfs(nodes.filter(n=>n.system===s).map(n=>n.id));
for(let [id,chains]of Object.entries(xyz)){
 assert.deepEqual(chains.map(c=>c.ca.length),[141,146,141,146]);
 for(let c of chains){
  assert.equal(c.fe.length,3);assert.equal(c.heme.length,8);assert.equal(c.oxygen.length,id==='2HHB'?0:2);
  for(let i=1;i<c.ca.length;i++){
   const d=Math.hypot(...c.ca[i].map((v,j)=>v-c.ca[i-1][j]));
   assert(d>2.6&&d<4.6,id+' CA distance '+d)
  }
 }
}
for(let f of ['app.js','models.js','icons.js','atlas.css','data/atlas.js','data/hemoglobin.js','assets/mark.svg','assets/heart.webp','assets/systems.webp'])assert(fs.statSync('docs/'+f).size>20);
const themes=dataset('themes','MEDICAL_THEMES');
assert.equal(index(themes).size,themes.length);
for(let t of themes){
 assert(t.intro&&t.body.length>=2&&t.ids.every(id=>N.has(id)),t.id);
 assert(new Set(t.ids.map(id=>N.get(id).system)).size>=2,t.id)
}
const proteins=dataset('structures','ATLAS_STRUCTURES');
for(let [id,counts] of Object.entries({'4NEF':[239,233,236,232],'2WQR':[319,323],'2Y7Q':[287,290,158],'1F88':[338],'3FSN':[513]})){
 assert.deepEqual(proteins[id].map(c=>c.ca.length),counts,id);
 for(let c of proteins[id]){
  for(let i=1;i<c.ca.length;i++){
   const d=Math.hypot(...c.ca[i].map((v,j)=>v-c.ca[i-1][j]));
   assert(c.breaks.includes(i)||d>2.6&&d<=4.5,id+' missed chain break '+i)
  }
 }
}
assert.equal(proteins['1F88'][0].ligand.length,20);assert.equal(proteins['3FSN'][0].ligand.length,1);
console.log('PASS',JSON.stringify({systems:S.size,entries:N.size,relations:rels.size,crossSystem:edges.filter(e=>N.get(e.a).system!==N.get(e.b).system).length,topics:paths.length,citationLocations:sources.length,sources:new Set(sources.map(s=>s.url)).size,themes:themes.length,structures:Object.keys({...xyz,...proteins})}));

for(const r of sources){
 if(r.pdf){
  const u=new URL(r.pdf.url);
  assert(u.protocol==='https:' && !u.password && !u.username && !u.hash && !u.port);
  assert(!u.search || /^\?(setid=[0-9a-f-]+&type=pdf|col=\d+)$/.test(u.search));
  assert(Number.isInteger(r.pdf.page) && r.pdf.page>0)
 }
 if(r.coordinates)assert(/^https:\/\/files\.rcsb\.org\/download\/[0-9A-Z]{4}\.pdb$/.test(r.coordinates))
}

// The reading index must work without the archived decorative illustrations.
const html=read('docs/index.html'), app=read('docs/app.js'),style=read('docs/atlas.css');
assert(!/assets\/(heart|systems)\.webp/.test(html+style+app),'decorative artwork loaded on the reading route');
for(const [bundle,globalName]of [['atlas','MEDICAL_ATLAS'],['themes','MEDICAL_THEMES']]){
 assert(html.includes('data/'+bundle+'.js')&&app.includes('window.'+globalName))
}

// Readings can revisit one structure through more than one independent argument.
const essays=dataset('perspectives','MEDICAL_PERSPECTIVES');
assert(html.includes('data/perspectives.js')&&app.includes('window.MEDICAL_PERSPECTIVES'));
assert.deepEqual(Object.keys(essays).sort(),[...S.keys()].sort(),'systems missing a reading page');
const coverage=new Set(),cited=new Set(),reach=new Map();
let viewCount=0,paraCount=0,refCount=0;
for(const [s,book]of Object.entries(essays)){
 assert(S.has(s)&&book.subject&&book.views.length>=2,s);
 const views=index(book.views);
 assert.equal(new Set(book.views.map(v=>v.title)).size,book.views.length,'non-unique story titles');
 for(const v of book.views){
  viewCount++;
  const key=s+'/'+v.id,next=new Set();
  reach.set(key,next);
  assert(v.id!=='index'&&v.angle&&v.title&&v.paras.length>=2,key);
  let quote=0;
  for(const p of v.paras){
   paraCount++;
   checkRefs(p);p.refs.forEach(r=>cited.add(R.get(r).url));refCount+=p.refs.length;
   for(const [id,num]of Object.entries(p.pages||{}))assert(p.refs.includes(id)&&Number.isInteger(num)&&num>0,id);
   const clean=p.text.replace(/\[([^\[\]]+)\]\(#(node|system)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\)/g,(_,name,kind,target,section)=>{
    if(kind==='system'){
     assert(S.has(target),target);
     if(section){
      assert(essays[target].views.some(u=>u.id===section),target+'/'+section);
      assert(key!==target+'/'+section);
      next.add(target+'/'+section)
     }
    }else{
     assert(N.has(target),target);coverage.add(target);quote++;
     if(section)assert(/^s[1-9]\d*$/.test(section)&&Number(section.slice(1))<=profiles[target]?.length,target)
    }
    return name
   });
   assert(clean.length>20&&!/[[\]<>#]|https?:|zotero:/.test(clean),key);
  }
  assert(quote>0&&[...next].some(k=>k.startsWith(s+'/')),key+' has no path to a related reading');
 }
 // All of an organ's perspectives should be accessible by following its prose.
 for(const start of views.keys()){
  const seen=new Set([s+'/'+start]);
  for(const path of seen)for(const other of reach.get(path))if(other.startsWith(s+'/'))seen.add(other);
  assert.equal(seen.size,views.size,'missing transitions from '+s+'/'+start)
 }
}
assert(nodes.filter(n=>n.system==='heart').every(n=>coverage.has(n.id)),'unlinked heart article');
console.log('Reading perspectives',JSON.stringify({systems:Object.keys(essays).length,views:viewCount,paragraphs:paraCount,sources:cited.size,citations:refCount,linkedArticles:coverage.size}));

// A study can be cited by a long-form article alone.
for(let r of R.keys())assert(used.has(r),'unused '+r);
// Every item in the stream must be a real story. Each article has two further
// readings, with hand-written context and a route out of its own organ system.
const lineup=dataset('reading','MEDICAL_READING');
assert(html.includes('data/reading.js')&&app.includes('window.MEDICAL_READING'));
assert.equal(lineup.length,viewCount,'unexpected stream length');
assert.deepEqual(lineup.map(r=>r.post).sort(),[...reach.keys()].sort(),'missing or repeated story');
const nextById=new Map();
let crossLinks=0;
for(const {post,next}of lineup){
 assert.equal(next.length,2,post);
 const others=new Set();
 let cross=false;
 for(const [target,reason]of next){
  assert(reach.has(target)&&target!==post&&!others.has(target),post+' -> '+target);
  assert(reason.trim()&&!/[<>#]|https?:|zotero:/i.test(reason),post);
  others.add(target);
  if(target.split('/')[0]!==post.split('/')[0]){cross=true;crossLinks++}
 }
 assert(cross,post+' lacks an exit to another organ');
 nextById.set(post,others);
}
for(const start of reach.keys()){
 const visits=new Set([start]);
 for(const here of visits)for(const target of nextById.get(here))visits.add(target);
 if(visits.size!==lineup.length){
  // A new manuscript may be linked in prose before its editorial placement.
  for(const here of visits)for(const target of [...reach.get(here),...nextById.get(here)])visits.add(target);
 }
 assert.equal(visits.size,lineup.length,'unreachable article from '+start);
}
console.log('Article feed',JSON.stringify({articles:lineup.length,continuations:lineup.length*2,crossLinks}));

// Series use the same article identity, references and paragraphs as the organ-system reader.
assert(html.includes('src="series.js')&&html.indexOf('src="series.js')<html.indexOf('src="app.js'));
const seriesWindow={};
require('node:vm').runInNewContext(read('docs/series.js'),{window:seriesWindow});
const byStory=new Map();
for(const [system,book] of Object.entries(essays)){
 for(const v of book.views){
  const key=system+'/'+v.id;
  byStory.set(key,{...v,system,href:'#system/'+key,sources:[...new Set(v.paras.flatMap(p=>p.refs))]});
 }
}
const series=seriesWindow.createAtlasSeries({byStory,refs:R,esc:s=>s,I:()=>'',linked:(url,label)=>label,
 citeMark:(ids,available)=>{for(const id of ids)assert(available.includes(id)&&R.has(id),'missing table citation '+id);return ''}});
assert.equal(series.chapters.length,10);
assert.equal(new Set(series.chapters).size,10);
const attachments=[],figures=[];
for(const [i,v] of series.chapters.entries()){
 assert.equal(series.order(v),i);
 assert(series.label(v).includes(series.path));
 assert(series.menu().includes(v.href));
 const nav=series.edge(v);
 if(i)assert(nav.includes(series.chapters[i-1].href));
 if(i+1<series.chapters.length)assert(nav.includes(series.chapters[i+1].href));
 for(const [j,p] of v.paras.entries()){
  const block=series.insert(v,j);
  if(!block)continue;
  attachments.push(block);
  const file=block.match(/src="(assets\/aquaporin\/[a-zA-Z0-9._-]+\.(?:jpg|png))"/)?.[1];
  if(file){
   const data=fs.readFileSync('docs/'+file);
   if(file.endsWith('.png'))assert.equal(data.readUInt32BE(0),0x89504e47,'PNG '+file);
   else assert.equal(data.readUInt16BE(0),0xffd8,'JPEG '+file);
   assert(block.includes('alt="')&&block.includes('原图')&&block.includes('CC'),'credit '+file);
   figures.push(file);
  }
 }
}
const packed=attachments.join('');
assert.equal(new Set(figures).size,fs.readdirSync('docs/assets/aquaporin').filter(f=>/\.(?:jpg|png)$/.test(f)).length);
assert.equal(figures.length,new Set(figures).size);
assert.equal((packed.match(/class="aq-table/g)||[]).length,3);
assert.equal((packed.match(/scope="row">AQP/g)||[]).length,13);
assert.equal((packed.match(/id="aq-concentration"/g)||[]).length,1);
console.log('Aquaporin series',JSON.stringify({stories:series.chapters.length,figures:figures.length,tables:3,calculator:1}));

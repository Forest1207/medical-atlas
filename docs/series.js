'use strict';
// A thematic route uses the same essays, article URLs and paragraph citations as the system feeds.
window.createAtlasSeries = ({byStory, esc, I, refs, citeMark, linked, dialogHeader, showModal})=>{
 const path='#series/aquaporin', title='水通道蛋白';
 const keys=['blood/aquaporin','kidney/aqp-evolution','kidney/aqp-family','kidney/aqp-pore','blood/aqp-flow','neuro/aqp-assembly','kidney/aqp-traffic','kidney/aqp-polarity','skin/aqp-tissues','endo/aqp-glycerol'];
 const chapters=keys.map(k=>byStory.get(k)).filter(Boolean);
 const order=v=>keys.indexOf(v.system+'/'+v.id);
 const num=i=>String(i+1).padStart(2,'0');
 const introduction='红细胞的体积保持不变时，胞内外的水仍在迅速交换。肾集合管的管壁则能在几十分钟内改变透水的快慢。两种现象都与水通道蛋白有关。从一条水孔到一层上皮，水流量取决于孔道的结构、通道在膜上的数量和位置，也取决于水在膜两侧的化学势差。'
 const menu=()=>`<section class="series-index">
   <nav class="story-nav" aria-label="阅读导航"><a href="#feed" class="return">${I('back',15)}全部文章</a><span>专题 · ${chapters.length} 篇</span></nav>
   <h1>${title}</h1><p class="series-lead">${introduction}</p>
   <nav aria-label="水通道蛋白专题目录"><ol>${chapters.map((v,i)=>`<li><a href="${v.href}"><span class="part-no">${num(i)}</span><span class="part-angle">${esc(v.angle)}</span><span class="part-title">${esc(v.title)}</span>${I('next',15)}</a></li>`).join('')}</ol></nav>
  </section>`;
 const label=v=>order(v)<0?'':`<a class="series-tag" href="${path}">${title}专题<span>${num(order(v))} / ${chapters.length}</span></a>`;
 const edge=v=>{
  const i=order(v); if(i<0)return '';
  const prev=chapters[i-1],next=chapters[i+1];
  return `<nav class="series-nav" aria-label="专题翻页">${prev?`<a href="${prev.href}" rel="prev" title="${esc(prev.title)}">${I('back',14)}上一篇</a>`:'<span></span>'}<a href="${path}">专题目录</a>${next?`<a href="${next.href}" rel="next" title="${esc(next.title)}">下一篇${I('next',14)}</a>`:'<span></span>'}</nav>`;
 };
 const pictures={
  synteny:{file:'assets/aquaporin/journal.pone.0113686.g003.jpg',width:1872,height:1847,credit:'Finn 等，2014，原图 3',source:'sa-ke',page:12,cc:'CC0',heading:'脊椎动物水通道基因及其邻近基因的排列',alt:'图 A 按物种排列染色体片段，第一行是人的 12 号染色体，Actinistia 行标示腔棘鱼的 2a、2b 和 2c。图 B 为七鳃鳗基因结构。',note:'A 最上方标有 Hsap 12 的一行，FAIM2 和 RACGAP1 之间依次为 AQP2、AQP5 和 AQP6。沿蓝色虚线向下找到腔棘鱼（Actinistia）一行，比较两侧的邻近基因和中间的三个拷贝。箭头朝向表示编码方向。B 放大了七鳃鳗的另一段基因组。'},
  tree:{file:'assets/aquaporin/journal.pone.0113686.g001.jpg',width:2038,height:2361,credit:'Finn 等，2014，原图 1',source:'sa-ke',page:8,cc:'CC0',heading:'由后口动物水通道编码序列推断的系统树',alt:'环形系统树的右上方是 AQP2、AQP5、AQP6，左侧是 AQP3、AQP7、AQP9 和 AQP10 等水甘油通道。',note:'在右上方找到哺乳动物的 AQP2 和 AQP5，沿两条树枝向内追溯，再与左侧 AQP3 的位置比较。内圈的数字是亚家族编号，树枝分叉处的数字表示后验支持度。外圈还列出其他动物的同源蛋白，其中一些在人体内没有相应编号。'},
  az1:{file:'assets/aquaporin/pbio.0000072.g001.jpg',width:485,height:1360,credit:'Savage 等，2003，原图 1',source:'aq-az',page:3,cc:'CC BY',heading:'大肠杆菌 AqpZ 的四聚体与单体水孔',alt:'A 从周质侧看到四个 AqpZ 亚基，B 示单体孔内排成一列的水分子，C 示蛋白和去垢剂的接触。',note:'A 从周质侧俯视四聚体。每个亚基的两半分别用黄色和蓝紫色表示。B 省略两段螺旋以显示孔腔。沿红色氧原子向下看，水分子从孔壁一侧转向另一侧，在 N63 和 N186 附近经过两段 NPA 基序。C 显示去垢剂分子与蛋白外侧的接触。'},
  az2:{file:'assets/aquaporin/pbio.0000072.g002.jpg',width:448,height:492,credit:'Savage 等，2003，原图 2',source:'aq-az',page:4,cc:'CC BY',heading:'水通道和甘油通道的孔径变化',alt:'大肠杆菌 AqpZ 的选择区及单体俯视图。曲线比较 AqpZ、AQP1、GlpF 沿孔轴的计算孔径。',note:'A、B 显示 AqpZ 的局部结构。C 横轴为沿孔轴的位置，纵轴为由原子坐标计算的直径。顺着下方的两个标记，比较选择区和 NPA 区。不同通道在选择区的差异尤其明显。绝对孔径受结构模型和计算所用原子半径的影响。'},
  eleven:{file:'assets/aquaporin/sciadv.aeb5769-f1.png',width:1650,height:1855,credit:'Suzuki 等，2026，原图 1',source:'aq-eleven',page:2,cc:'CC BY 4.0',heading:'人 AQP11 的亚基组成和跨膜方向',alt:'A 为哺乳动物水通道蛋白亲缘树，B 为人 AQP11 三聚体冷冻电镜密度图，C 为七跨膜螺旋与 NPC、NPA 基序，D、E 为亚基界面。',note:'A 按序列排列家族成员。B 的三个颜色分别标出三个亚基。C 深蓝色的 H0 使氨基端位于内质网腔内，HB 和 HE 只伸到膜的中部。D、E 进一步比较亚基界面。'},
  ten:{file:'assets/aquaporin/41467_2018_7176_Fig1_HTML.jpg',width:686,height:576,credit:'Gotfryd 等，2018，原图 1',source:'aq-ten',page:3,cc:'CC BY 4.0',heading:'人脂肪细胞和重构膜中的甘油转运',alt:'a 甘油转运示意。b 人脂肪细胞的胞内 pH 和膜囊泡通透性。c 重构膜在 pH 5.5、7.4 下对水及甘油的转运。d AQP10 的免疫荧光。',note:'b 左图记录活细胞的 pH，右侧两图在设定的 pH 下比较分离的膜囊泡。c 单独重构各通道，比较上排的水和下排的甘油，尤其是最右侧的 AQP10。实验设置的 pH 5.5 和 7.4 与活细胞曲线的范围不同。'}
 };
 const credit=f=>`${linked(refs.get(f.source).url,f.credit+' · PDF 第 '+f.page+' 页','')} · ${f.cc==='CC0'?linked('https://creativecommons.org/publicdomain/zero/1.0/',f.cc,''):f.cc==='CC BY'?linked('https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.0000072',f.cc,''):linked('https://creativecommons.org/licenses/by/4.0/',f.cc,'')} · 原图未改动`;
 const photo=(v,name)=>{
   const f=pictures[name];
   return `<figure class="aq-figure ${name==='az1'?'aq-tall':''}"><button type="button" class="aq-image" data-act="aq-image" data-id="${name}" aria-label="放大查看${esc(f.heading)}"><img width="${f.width}" height="${f.height}" src="${f.file}" alt="${esc(f.alt)}" loading="lazy"></button><figcaption><strong>${f.heading}</strong>${f.note}<span class="aq-credit">${credit(f)}</span></figcaption></figure>`
 };
 const enlarge=id=>{
   const f=pictures[id];if(!f)return;
   showModal(dialogHeader(f.heading)+`<div class="aq-zoom-body"><span class="aq-zoom-note">点击图片放大，再次点击缩回</span><div class="aq-pan" tabindex="0" aria-label="放大后可横向滚动"><button data-act="aq-native" aria-label="放大图像" aria-pressed="false" type="button"><img src="${f.file}" alt="${esc(f.alt)}" width="${f.width}" height="${f.height}"></button></div><div>${f.note}</div><div class="aq-credit">${credit(f)}</div></div>`,'aq-zoom','[data-act="close"]')
 };
 const groups=[
  ['经典型',[
    ['AQP0','晶状体纤维细胞','参与水转运和相邻纤维细胞的膜连接。','aq-lens'],
    ['AQP1','红细胞、肾近端小管','红细胞快速交换水，近端小管两侧膜参与等渗重吸收。','aq-denker aq-location aq-prox'],
    ['AQP2','集合管主细胞顶膜和胞内囊泡','血管加压素改变顶膜上的水孔数目。','aq-collect sa-kw'],
    ['AQP4','星形胶质细胞足突、集合管基底外侧膜','脑内有血管周极性分布，在集合管参与水的转运。','aq-pole aq-three'],
    ['AQP5','唾液腺浆液性腺泡','缺失小鼠受刺激后的唾液水分明显减少。','aq-saliva'],
    ['AQP6','肾 α 型闰细胞内的囊泡','异源表达时低 pH 可激活阴离子电导。','aq-acid aq-six']
  ]],
  ['水甘油通道',[
    ['AQP3','表皮、集合管基底外侧膜','转运甘油和水，影响角质层水合与尿浓缩。','aq-skin aq-three'],
    ['AQP7','脂肪细胞','参与脂肪分解后甘油的释放。','aq-seven'],
    ['AQP9','肝细胞血窦侧','摄取甘油，为糖异生提供原料。','aq-eight aq-nine'],
    ['AQP10','人的脂肪细胞','甘油通透性受胞质侧 pH 调节。','aq-ten']
  ]],
  ['AQP8 型',[['AQP8','大鼠肝细胞胞内和毛细胆管侧','cAMP 类似物促进通道向毛细胆管侧膜转移。','aq-eight']]],
  ['非典型水通道',[
    ['AQP11','内质网膜','人源蛋白呈三聚体，重构膜上可通水和甘油。','aq-eleven'],
    ['AQP12','胰腺腺泡细胞','已见胞内定位。人的两个基因座分别为 AQP12A、AQP12B。','aq-twelve aq-twelve-a aq-twelve-b']
  ]]
 ];
 const family=v=>`<figure class="aq-table aq-family"><table><caption>水通道蛋白的分组、分布与功能</caption><thead><tr><th scope="col">成员</th><th scope="col">代表性部位</th><th scope="col">主要观察</th></tr></thead>
 ${groups.map(([group,rows])=>`<tbody><tr class="aq-group"><th scope="rowgroup" colspan="3">${group}</th></tr>${rows.map(([name,site,finding,src])=>`<tr><th scope="row">${name}</th><td>${site}</td><td>${finding}${citeMark(src.split(' ').sort((a,b)=>v.sources.indexOf(a)-v.sources.indexOf(b)),v.sources)}</td></tr>`).join('')}</tbody>`).join('')}</table></figure>`;
 const samples={
  'aq-oocyte':{title:'卵母细胞膜的渗透水通透系数',columns:['处理','细胞数','P<sub>f</sub>（10⁻⁴ cm/s）'],rows:[['对照','18','26.3 ± 16.5'],['CHIP28 RNA','24','216 ± 60']],note:'两组均在 22 ℃ 下从 200 mOsm/L 的缓冲液转入 70 mOsm/L 的缓冲液。数据为均值 ± 标准差。两组均值之比约为 8.2。',credit:'Preston 等，1992，第 385 页及图 2'},
  'aq-avp':{title:'血管加压素对集合管水通透性与 AQP2 分布的影响',columns:['时间点','P<sub>f</sub>（μm/s）','金颗粒数之比<br>（顶膜／囊泡）'],rows:[['刺激前','163 ± 58','0.32 ± 0.03'],['刺激 40 分钟','646 ± 77','1.38 ± 0.14'],['洗脱 40 分钟','204 ± 68','0.35 ± 0.04']],note:'均值 ± 标准误。中列为同一组 9 条集合管的连续测量。右列为分别在三个时间点固定的三组小管，依次为 11、10、9 条。',credit:'Nielsen 等，1995，表 1 的 C 组及图 3A'}
 };
 const measured=(v,id)=>{
   const t=samples[id];
   return `<figure class="aq-table aq-measure"><table><caption>${t.title}</caption><thead><tr>${t.columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(([l,...cols])=>`<tr><th scope="row">${l}</th>${cols.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><figcaption>${t.note}<span class="aq-credit">据 ${linked(refs.get(id).url,t.credit,'')} 整理。</span></figcaption></figure>`;
 };
 const water=()=>`<figure class="aq-calculation"><figcaption><strong>AQP1 单孔的净水流</strong>改变两侧有效渗透粒子的浓度差。两侧静水压相同，取人红细胞 AQP1 的单孔系数 1.17 × 10⁻¹³ cm³/s。</figcaption>
   <div class="aq-delta"><label for="aq-concentration">右侧减左侧</label><span id="aq-value">+100 mOsm/L</span></div>
   <input type="range" id="aq-concentration" min="-200" max="200" step="10" value="100" aria-describedby="aq-direction" aria-valuetext="+100 mOsm/L">
   <div class="aq-scale" aria-hidden="true"><span>−200</span><span>0</span><span>+200</span></div>
   <div class="aq-calculated" role="status" aria-live="polite"><strong id="aq-direction"></strong><output id="aq-output" for="aq-concentration"></output></div>
   <div class="aq-buttons"><button type="button" data-act="aq-swap">交换两侧</button><button type="button" data-act="aq-balance">调至等渗</button><button type="button" data-act="aq-start">恢复示例</button></div>
   <div class="aq-method">计算示例。ΔC 用 mol/cm³ 表示时，每秒净通过的水分子数为 p<sub>f</sub> × |ΔC| × N<sub>A</sub>。N<sub>A</sub> 为阿伏伽德罗常数。数值取三位有效数字。</div></figure>`;
 function refresh(){
   const input=document.getElementById('aq-concentration');if(!input)return;
   const c=Number(input.value), rate=1.17e-13*Math.abs(c)*1e-6*6.02214076e23;
   const direction=c>0?'左侧 → 右侧':c<0?'左侧 ← 右侧':'两侧双向交换，净流为零';
   const unit=(c>0?'+':'')+c+' mOsm/L';
   document.getElementById('aq-value').textContent=unit;
   input.setAttribute('aria-valuetext',unit);
   document.getElementById('aq-direction').textContent=direction;
   document.getElementById('aq-output').value=c?'约 '+Number((rate/10000).toPrecision(3)).toLocaleString('zh-CN',{maximumSignificantDigits:3,useGrouping:false})+' 万个水分子/秒':'0 个水分子/秒';
 }
 const controls=act=>{
   const input=document.getElementById('aq-concentration');if(!input)return;
   input.value=String(act==='aq-swap'?-Number(input.value):act==='aq-start'?100:0);
   refresh()
 };
 // Anchor each insert to the paragraph with its evidence. The feed continues to use the original lead.
 const inserts={
  aquaporin:[[7,'aq-oocyte',v=>measured(v,'aq-oocyte')]],
  'aqp-evolution':[[7,'sa-ke',v=>photo(v,'synteny')]],
  'aqp-family':[[3,'sa-ke',v=>photo(v,'tree')],[6,'aq-eleven',v=>photo(v,'eleven')],[9,'aq-eight',family]],
  'aqp-pore':[[3,'aq-az',v=>photo(v,'az1')],[5,'aq-glpf',v=>photo(v,'az2')]],
  'aqp-flow':[[9,'aq-flow',water]],
  'aqp-traffic':[[3,'aq-avp',v=>measured(v,'aq-avp')]],
  'aqp-glycerol':[[7,'aq-ten',v=>photo(v,'ten')]]
 };
 const insert=(v,i)=>{
  const at=inserts[v.id]?.find(([num])=>num===i+1);
  return at&&v.paras[i].refs.includes(at[1]) ? at[2](v) : ''
 };
 return {menu,label,edge,insert,refresh,controls,enlarge,path,title,chapters,order};
};

'use strict';
window.medModel=(root,type,I)=>{
 const pump=type==='pump';
 if(['pump','air'].includes(type)){
 const sliders=pump?[
  ['舒张末期容积','EDV','mL',60,210,120,5],
  ['收缩末期容积','ESV','mL',10,150,50,5],
  ['心率','HR','次/min',40,150,70,1]
 ]:[
  ['血红蛋白浓度','Hb','g/dL',4,20,15,.5],
  ['氧饱和度','SaO₂','%',60,100,98,1],
  ['动脉氧分压','PaO₂','mmHg',30,150,100,1],
  ['心排血量','CO','L/min',2,9,5,.1]
 ];
 root.innerHTML=`<section class="modelbox"><div class="secthead"><h3>${pump?'心室容积与泵血功能':'血液携氧与氧输送'}</h3><button type="button" class="linkbtn" id="resetcalc">${I('reset',15)}复位</button></div>
 <div class="sliders">${sliders.map(([label,k,unit,min,max,value,step],i)=>`<label><span>${label} <small>${k}</small></span><output></output><input data-i="${i}" value="${value}" type="range" step="${step}" min="${min}" max="${max}" aria-label="${label}"></label>`).join('')}</div>
 <div id="mathresult" aria-live="polite"></div>
 <div class="equations">${pump?'SV = EDV − ESV<br>EF = SV ÷ EDV × 100%<br>CO = HR × SV ÷ 1 000':'CaO₂ ≈ 1.34 × Hb × (SaO₂ ÷ 100) + 0.003 × PaO₂<br>DO₂ = 10 × CO × CaO₂'}</div>
 <p class="subtle">${pump?'示例假设无瓣膜反流和分流。收缩末期容积始终小于舒张末期容积。':'饱和度按百分数输入。各参数独立调整以说明公式中的贡献，实际血液的氧分压与饱和度受氧解离曲线约束。'}数据为教学设定。</p></section>`;
 const inputs=Array.from(root.querySelectorAll('input'));
 const result=(label,num,unit)=>`<div><small>${label}</small><b>${num}</b><span>${unit}</span></div>`;
 function calc(){
  if(pump){inputs[1].max=Math.min(150,Number(inputs[0].value)-5);if(+inputs[1].value>+inputs[1].max)inputs[1].value=inputs[1].max}
  inputs.forEach((el,i)=>el.previousElementSibling.textContent=el.value+' '+sliders[i][2]);
  const [a,b,c,d]=inputs.map(e=>Number(e.value)),v=a-b,o2=1.34*a*b/100+.003*c;
  root.querySelector('#mathresult').innerHTML=pump?
   result('每搏量',v,'mL')+result('射血分数',(v/a*100).toFixed(1),'%')+result('心排血量',(v*c/1000).toFixed(2),'L/min'):
   result('血氧含量',o2.toFixed(2),'mL/dL')+result('其中溶解氧',(.003*c).toFixed(2),'mL/dL')+result('氧输送量',(o2*d*10).toFixed(1),'mL/min')
 }
 inputs.forEach(i=>i.addEventListener('input',calc));
 root.querySelector('#resetcalc').onclick=()=>{inputs.forEach((i,k)=>{i.max=sliders[k][4];i.value=sliders[k][5]});calc()};calc();return ()=>{}
 }
 const views={
 hb:{name:'血红蛋白的空间结构',codes:['2HHB','1HHO']},
 aqp:{name:'水通道蛋白 2 的跨膜结构',codes:['4NEF']},
 ige:{name:'IgE 的 Fc 段与受体结合',codes:['2WQR','2Y7Q']},
 rho:{name:'视紫红质与视黄醛',codes:['1F88']},
 rpe:{name:'RPE65 与活性中心的铁离子',codes:['3FSN']}
 };
 const spec={
 '2HHB':['脱氧态','1.74','脱氧结构的四个血红素中心均未结合氧分子。','α 链','β 链','血红素中心'],
 '1HHO':['氧合态','2.10','氧合结构的四个血红素中心各结合一个氧分子。依据生物学组装体的对称操作重建四聚体。','α 链','β 链','血红素中心','氧分子'],
 '4NEF':['人 AQP2','2.75','显示 A、B、C、D 四条链的已解析区段。每个亚基内各有一条水通路，水分子并不沿四聚体中央通过。','A 链','B 链','C 链','D 链'],
 '2WQR':['游离态','1.90','人 IgE 的 Fc 段由两条重链的恒定区组成。此处显示 A、B 链，未画出糖链。','Fc 段 A 链','Fc 段 B 链'],
 '2Y7Q':['受体结合态','3.40','B、D 链是人 IgE 的 Fc 段。橙色的 A 链为受体 α 亚基的胞外区。此处展示复合物中已解析的部分。','Fc 段 B 链','Fc 段 D 链','受体 α 链'],
 '1F88':['牛视紫红质','2.80','显示 A 链及视黄醛的碳原子位置。橙色原子位于蛋白质内部的配体结合口袋。','视蛋白 A 链','视黄醛'],
 '3FSN':['牛 RPE65','2.14','显示 A 链及其结合的二价铁。该蛋白的结构与视网膜色素上皮中维生素 A 衍生物的转化有关。','RPE65 A 链','Fe²⁺']
 };
 const config=views[type];
 root.innerHTML=`<section class="modelbox mol"><div class="secthead"><h3>${config.name}</h3><button type="button" class="linkbtn" id="resetmol">${I('reset',15)}复位</button></div>
 <div class="molbar">${config.codes.map(k=>config.codes.length>1?`<button data-mol="${k}">${spec[k][0]} · ${k}</button>`:`<a class="out" href="https://www.rcsb.org/structure/${k}" target="_blank" rel="noopener noreferrer">${spec[k][0]} · PDB ${k} ${I('external',14)}</a>`).join('')}</div>
 <div class="canvasbox"><canvas tabindex="0" aria-label="${config.name}三维模型。拖动或使用方向键旋转，加减号缩放。"></canvas><div class="moltools"><button aria-label="放大">${I('plus',16)}</button><button aria-label="缩小">${I('minus',16)}</button></div><div id="resol"></div></div>
 <div class="legend"></div>
 <p class="subtle" id="moldesc"></p><p class="subtle">拖动或按方向键旋转。线条连接相邻的 Cα 原子。${type==='hb'?'血红素仅示意中心铁和附近的环原子。':''}${config.codes.length>1?'两套坐标各自展示，未按同一参照系叠合。':'轨迹在未解析的区段断开。'}</p></section>`;
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),coords={...window.HB_COORDS,...window.ATLAS_STRUCTURES};
 let a=.28,b=.24,scale=1,code=config.codes[0],pts=null,center=[0,0,0],drag=null,span=80,colors=[];
 function load(){
   pts=coords[code];let all=pts.flatMap(p=>p.ca);
   center=center.map((_,i)=>all.reduce((s,p)=>s+p[i],0)/all.length);
   span=type==='hb'?80:Math.max(...all.map(p=>Math.hypot(...p.map((x,i)=>x-center[i]))))*2.09;
   const palette=type==='aqp'?['#2264ca','#10827f','#9657cd','#d67b28']:['#2264ca','#10827f','#c06221','#db395f'];
   if(type==='rho'||type==='rpe')palette[1]='#bd672a';
   colors=type==='hb'?['#2264ca','#10827f','#4081e5','#139b90']:palette;
   const [,res,txt,...labels]=spec[code];
   root.querySelector('#resol').textContent='X 射线衍射 · '+res+' Å';
   root.querySelector('#moldesc').textContent=txt;
   root.querySelector('.legend').innerHTML=labels.map((l,i)=>`<span ${l==='氧分子'?'id="oxykey"':''} style="--ink:${palette[i]}">${l}</span>`).join('');
   root.querySelectorAll('[data-mol]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.mol===code));
   draw()
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!pts)return;
  const dpi=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);c.setTransform(dpi,0,0,dpi,0,0);
  const unit=scale*Math.min(w,h)/span,co=Math.cos(a),si=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  function project(p){
   const [x,y,z]=p.map((v,i)=>v-center[i]),zz=z*co-x*si;
   return [w/2+unit*(co*x+si*z),h/2+unit*(cb*y-sb*zz),sb*y+cb*zz]
  }
  const lines=[];
  function seg(p,q,col,width){lines.push({p,q,col,width,z:(p[2]+q[2])*.5})}
  pts.forEach((ch,i)=>{
    const ca=ch.ca.map(project);
    for(let j=1;j<ca.length;j++)if(!ch.breaks?.includes(j))seg(ca[j-1],ca[j],colors[i],1.43);
    if(ch.ligand)for(const a of ch.ligand){let p=project(a);lines.push({p,z:p[2]+.8,col:'#ca6524',radius:ch.ligand.length>1?.94:1.75})}
    if(!ch.fe?.length)return;
    const fe=project(ch.fe),coords=ch.heme.map(r=>project(r[1]));
    for(let j=0;j<coords.length;j++){seg(coords[j],fe,'#c57a3e',.53);const q=coords.filter(p=>p!==coords[j]).sort((a,b)=>Math.hypot(...a.map((v,k)=>v-coords[j][k]))-Math.hypot(...b.map((v,k)=>v-coords[j][k])));seg(coords[j],q[0],'#b7652c',.66);seg(coords[j],q[1],'#b7652c',.66)}
    lines.push({p:fe,z:fe[2]+1,col:'#b8652c',radius:1.3});
    ch.oxygen.forEach(o=>{const p=project(o);lines.push({p,z:p[2]+1,col:'#df2f56',radius:.87})})
  });
  c.lineCap='round';
  for(const e of lines.sort((x,y)=>x.z-y.z)){
   const [x,y]=e.p,lit=Math.max(.4,Math.min(1,.78+e.z/111));c.globalAlpha=1;
   if(e.radius){c.beginPath();c.arc(x,y,e.radius*unit,0,Math.PI*2);c.fillStyle=e.col;c.fill();c.strokeStyle='#ffffffaf';c.lineWidth=.7;c.stroke();continue}
   const [u,v]=e.q;
   const line=(col,width,add=0)=>{c.beginPath();c.moveTo(x+add,y+add);c.lineTo(u+add,v+add);c.lineWidth=width;c.strokeStyle=col;c.stroke()};
   line('#f9fbff',unit*e.width+.68);c.globalAlpha=lit;line(e.col,unit*e.width);c.globalAlpha=.28;line('#ffffff',unit*e.width*.3,-.17*unit)
  }
 }
 const zoom=d=>{scale=Math.min(2.5,Math.max(.6,scale+d));draw()};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 canvas.onpointermove=e=>{if(drag){a+=(e.clientX-drag[0])*.014;b-=(e.clientY-drag[1])*.014;drag=[e.clientX,e.clientY];draw()}};
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null;
 canvas.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();
   if(e.key==='ArrowRight')a+=.14;else if(e.key==='ArrowLeft')a-=.14;else if(e.key==='ArrowUp')b+=.14;else if(e.key==='ArrowDown')b-=.14;else zoom(e.key==='-'?-.14:.14);draw()
 };
 root.querySelectorAll('[data-mol]').forEach(t=>t.onclick=()=>{code=t.dataset.mol;load()});
 root.querySelectorAll('.moltools button').forEach((t,i)=>t.onclick=()=>zoom(i?-.16:.16));
 root.querySelector('#resetmol').onclick=()=>{a=.28;b=.24;scale=1;draw()};
 load();const obs=new ResizeObserver(draw);obs.observe(canvas);return ()=>obs.disconnect()
};

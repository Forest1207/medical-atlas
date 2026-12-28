'use strict';
window.medModel=(root,type,I)=>{
 const pump=type==='pump';
 if(type!=='hb'){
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
 root.innerHTML=`<section class="modelbox mol"><div class="secthead"><h3>血红蛋白的空间结构</h3><button type="button" class="linkbtn" id="resetmol">${I('reset',15)}复位</button></div>
 <div class="molbar"><button data-mol="2HHB" aria-pressed="true">脱氧态 · 2HHB</button><button data-mol="1HHO" aria-pressed="false">氧合态 · 1HHO</button></div>
 <div class="canvasbox"><canvas tabindex="0" aria-label="血红蛋白三维主链模型。拖动或使用方向键旋转，加减号缩放。"></canvas><div class="moltools"><button aria-label="放大">${I('plus',16)}</button><button aria-label="缩小">${I('minus',16)}</button></div><div id="resol"></div></div>
 <div class="legend"><span style="--ink:#266fd9">α 链</span><span style="--ink:#129189">β 链</span><span style="--ink:#bd672a">血红素中心</span><span id="oxykey" style="--ink:#db395f" hidden>氧分子</span></div>
 <p class="subtle" id="moldesc"></p><p class="subtle">拖动或按方向键旋转。两套晶体坐标独立展示，线条连接相邻的 Cα 原子，血红素仅标示中心铁和邻近原子。</p></section>`;
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),coords=window.HB_COORDS;
 let a=.28,b=.24,scale=1,code='2HHB',pts=null,center=[0,0,0],drag=null;
 const interp=(p,q,d)=>p.map((v,i)=>v*(1-d)+q[i]*d);
 function load(){
   pts=coords[code];let all=pts.flatMap(p=>p.ca);
   center=center.map((_,i)=>all.reduce((s,p)=>s+p[i],0)/all.length);
   root.querySelector('#resol').textContent=code==='2HHB'?'X 射线衍射 · 1.74 Å':'X 射线衍射 · 2.10 Å';
   root.querySelector('#moldesc').textContent=code==='2HHB'?'脱氧结构的四个血红素中心均未结合氧分子。':'氧合结构的每个血红素中心旁各有一个氧分子。模型根据生物学组装体的对称操作重建四聚体。';
   root.querySelector('#oxykey').hidden=code==='2HHB';
   root.querySelectorAll('[data-mol]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.mol===code));
   draw()
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!pts)return;
  const dpi=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);c.setTransform(dpi,0,0,dpi,0,0);
  const unit=scale*Math.min(w,h)/80,co=Math.cos(a),si=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  function project(p){
   const [x,y,z]=p.map((v,i)=>v-center[i]),zz=z*co-x*si;
   return [w/2+unit*(co*x+si*z),h/2+unit*(cb*y-sb*zz),sb*y+cb*zz]
  }
  const lines=[],colors=['#2264ca','#10827f','#4081e5','#139b90'];
  function seg(p,q,col,width){lines.push({p,q,col,width,z:(p[2]+q[2])*.5})}
  pts.forEach((ch,i)=>{
    const ca=ch.ca.map(project);
    for(let j=1;j<ca.length;j++)seg(ca[j-1],ca[j],colors[i],1.43);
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
   line('#f9fbff',unit*e.width+1);c.globalAlpha=lit;line(e.col,unit*e.width);c.globalAlpha=.28;line('#ffffff',unit*e.width*.3,-.17*unit)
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

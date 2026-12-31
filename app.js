const $=s=>document.querySelector(s), k='#0e0d12',w='#fff5df',red='var(--r)',sky=$('#sky'),canvas=$('#world'),dlg=$('dialog'),inner=$('#inner'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=9;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
let skyline='';
for(let layer=0;layer<2;layer++){
 skyline+='<g id="blocks'+layer+'">';
 for(let x=-100;x<1560;){
 let d=24+rnd()*83,y=735+layer*85-rnd()*145-Math.pow(Math.abs(x-730)/730,4)*270;
 let ink=layer?k:'#910f27';
 skyline+='<g transform="translate('+x+' '+y+') skewY('+(x<700?12:-12)+')"><path fill="'+ink+'" d="M0 0h'+d+'v650H0z M10 0v-12h12v12 M15 0v-70h2v70"/>';
 for(let j=5;j<d-6;j+=12)for(let i=12;i<Math.min(870-y,280);i+=18)if(rnd()<.32)skyline+='<rect x="'+j+'" y="'+i+'" width="5" height="10" fill="'+(rnd()<.82?red:w)+'"/>';
 skyline+='</g>';x+=d-1;
 }
 skyline+='</g>';
}
sky.innerHTML=skyline+'<path fill="'+k+'" d="M0 730L340 824 902 793 1440 700V900H0Z"/><path stroke="'+k+'" stroke-width="4" fill="none" d="M-80 245Q160 620 380 468M-70 268Q180 640 385 465M1220 475Q1440 456 1510 90M1200 481Q1440 510 1500 120"/>';
const T=THREE, scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.05,100);
const rig=new T.Group(),disc=new T.Group(),pivot=new T.Group(),models=['REBEL','ECLIPSE','STATIC'];
scene.add(rig);rig.add(disc,pivot);
let renderer,model=0,x=0,y=0,yaw=-.29,pitch=.24,drag=null,hold=0,burst=0,alt=false,sfx=false,audio;
let spin=0,speed=0,running=!reduce,flip=0,flipTarget=0;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){}
const rgb=c=>new T.Color(c),tau=Math.PI*2;
scene.add(new T.HemisphereLight(0xffffff,0xffc5d6,1.9));
const key=new T.DirectionalLight(0xfffbec,2.6);key.position.set(-3,4,6);scene.add(key);
const rim=new T.DirectionalLight(0xdaebff,3);rim.position.set(4,-2,2);scene.add(rim);
function paint(n){
 const c=document.createElement('canvas');c.width=c.height=n;
 const ctx=c.getContext('2d');ctx.translate(n/2,n/2);ctx.scale(n/1000,n/1000);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {c,ctx,map}
}
const faces=[paint(1536),paint(1536)],paper=paint(1024);
function circle(ctx,r,c,width=0){
 ctx.beginPath();ctx.arc(0,0,r,0,tau);
 if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function star(ctx,a,b,r,n,col,angle=0){
 ctx.beginPath();for(let i=0;i<n*2;i++){
  let d=i%2?r*.41:r,t=i*Math.PI/n+angle;
  ctx.lineTo(a+Math.cos(t)*d,b+Math.sin(t)*d)
 }ctx.closePath();ctx.fillStyle=col;ctx.fill()
}
function ink(ctx,str,px,a,b,col,font='Anton'){
 ctx.fillStyle=col;ctx.textAlign='center';ctx.font=px+'px '+font+',sans-serif';ctx.fillText(str,a,b)
}
function artwork(){
 let color=alt?'#ac76ff':'#ff1835',accent=[color,'#ffcc37','#62ddd7'][model];
 faces.forEach(({ctx:g,map},i)=>{
  let hue=i?'#ae73ff':['#ff1835','#ffcc37','#62ddd7'][model];
  g.save();circle(g,500,k);
  const shine=g.createConicGradient(.18,0,0);
  for(let a=0;a<=40;a++){
   let v=[0,1,2,4,12,36,76,41,21,10,3,2,2,7,24,9,1,0,1,0][a%20];
   shine.addColorStop(a/40,'rgb('+(12+v)+','+(11+v)+','+(18+v*1.13)+')')
  }
  circle(g,486,shine);
  for(let n=224;n<482;n+=4)circle(g,n,n%44?'#00000088':'#030308',n%44?1.3:5);
  for(let n of [223,265,353,441,479,493])circle(g,n,'#fffbe499',1.6);
  circle(g,215,hue);circle(g,203,k,3);circle(g,168,k,2);
  for(let j=0;j<48;j++){g.rotate(tau/48);g.fillStyle=k;g.fillRect(-1,177,2,j%4?8:18)}
  g.rotate(-.16);
  if(model===0){star(g,0,0,162,7,w,-1.4);ink(g,'R09',115,0,-23,k)}
  if(model===1){circle(g,154,k);circle(g,120,w);g.translate(40,-24);circle(g,102,k);g.translate(-40,24)}
  if(model===2){for(let j=-8;j<=8;j++){let a=58+73*Math.cos(j*1.23)**2;g.fillStyle=k;g.fillRect(j*16-5,-a,10,a*2)}}
  g.fillStyle=k;g.fillRect(-77,58,154,47);ink(g,'SIDE  '+(i?'B':'A'),34,0,96,w);
  circle(g,23,k);circle(g,15,w);circle(g,10,k);
  g.restore();map.needsUpdate=true
 });
 const g=paper.ctx;
 g.save();g.fillStyle=k;g.fillRect(-500,-500,1000,1000);
 g.fillStyle=w;g.fillRect(-483,-483,966,966);
 g.fillStyle=accent;g.fillRect(-460,-460,920,920);
 for(let j=-420;j<460;j+=13)for(let a=-410;a<460;a+=13){g.fillStyle=k;g.beginPath();g.arc(a,j,Math.max(0,(a-j)*.006),0,tau);g.fill()}
 star(g,0,0,590,11,k,.15);star(g,0,0,460,11,w,.15);
 g.save();g.rotate(-Math.PI/2);ink(g,models[model],128,0,-316,k);g.restore();
 g.fillStyle=k;g.fillRect(-455,369,910,85);
 ink(g,'FANYUJIU    •    VOL. 0'+(model+1)+'     /     33⅓ RPM',49,-36,433,w);
 ink(g,'09',222,-250,306,k);star(g,-357,-364,95,5,w,-1.7);
 g.restore();paper.map.needsUpdate=true;
}
artwork();document.fonts.ready.then(artwork);
function mesh(parent,g,m,a,b,z){
 let obj=new T.Mesh(g,m);parent.add(obj);obj.position.set(a,b,z);return obj
}
const basic=color=>new T.MeshBasicMaterial({color});
const steel=new T.MeshPhongMaterial({color:0xbabaab,specular:0xffffff,shininess:27});
const dark=basic(k),ivory=basic(w),tip=basic('#ff1835');
function drum(parent,r,h,m,a,b,z){return mesh(parent,new T.CylinderGeometry(r,r,h,80).rotateX(Math.PI/2),m,a,b,z)}
const sleeve=mesh(rig,new T.BoxGeometry(3.51,3.51,.075),[dark,dark,dark,dark,new T.MeshBasicMaterial({map:paper.map}),dark],-.58,.045,-.67);
sleeve.rotation.z=.27;
drum(disc,1.886,.12,dark,0,0,0);
faces.forEach(({map},i)=>{
 const face=mesh(disc,new T.CircleGeometry(1.89,144),new T.MeshBasicMaterial({map}),0,0,i?-.062:.062);
 if(i)face.rotation.y=Math.PI
});
drum(disc,.061,.18,steel,0,0,0);
pivot.position.set(1.79,1.25,.24);
for(let [radius,z,material] of [[.29,0,dark],[.245,.05,steel],[.191,.105,dark],[.14,.13,ivory],[.083,.16,dark]])drum(pivot,radius,.07,material,0,0,z);
function bar(a,b,r,m){
 const v=new T.Vector3(...a),u=new T.Vector3(...b),d=u.clone().sub(v);
 const q=mesh(pivot,new T.CylinderGeometry(r,r,d.length(),16),m,...v.lerp(u,.5).toArray());q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
}
bar([0,.49,.1],[0,-1.39,.1],.066,dark);bar([0,.49,.14],[0,-1.39,.14],.045,steel);
bar([0,.28,.1],[0,.62,.1],.128,dark);bar([0,.35,.1],[0,.49,.1],.13,steel);
bar([0,-1.36,.1],[-.42,-1.83,.1],.067,dark);bar([0,-1.36,.14],[-.42,-1.83,.14],.045,steel);
mesh(pivot,new T.BoxGeometry(.24,.52,.16),dark,-.48,-1.93,.08).rotation.z=-.68;
mesh(pivot,new T.BoxGeometry(.154,.31,.055),tip,-.51,-1.97,.187).rotation.z=-.68;
function drawFlat(){
 const g=canvas.getContext('2d');if(!g)return;
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 g.clearRect(0,0,innerWidth,innerHeight);g.save();g.translate(cx,cy);g.scale(size*unit,size*unit);
 g.save();g.rotate(-.27);g.drawImage(paper.c,-2.3,-1.75,3.5,3.5);g.restore();
 g.scale(Math.max(.04,Math.abs(Math.cos(flip))),1);g.rotate(-spin);g.drawImage(faces[alt?1:0].c,-1.89,-1.89,3.78,3.78);g.restore()
}
const town=new T.Scene(),street=new T.PerspectiveCamera(45,1,.1,100);
function city(){
 const blocks=[];
 function box(a,b,z,l,h,d,c){blocks.push([a,b,z,l,h,d,c])}
 for(let row=0;row<3;row++){
  const z=-row*4;
  for(let a=-38;a<38;){
   const l=.52+rnd()*1.8,h=-2.35-rnd()*1.38+Math.min(2.1,Math.abs(a)*.18)-row*.39;
   const c=['#100d18','#32101e','#730f21'][row];
   box(a,h-5,z,l,10,1.5,c);
   box(a,h+.11,z,l*.58,.22,.89,c);
   if(rnd()>.4)box(a,h+.48,z,.032,.98,.032,c);
   for(let j=0;j<10;j++)for(let b=-l/2+.13;b<l/2-.05;b+=.24){
    if(rnd()>.72)box(a+b,h-.2-j*.3,z+.76,.106,.16,.015,rnd()>.82?w:'#d41a31')
   }
   a+=l+.14;
  }
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),blocks.length);
 const matrix=new T.Matrix4();
 blocks.forEach(([a,b,z,l,h,d,c],i)=>{
  mesh.setMatrixAt(i,matrix.makeScale(l,h,d).setPosition(a,b,z));mesh.setColorAt(i,rgb(c))
 });
 town.add(mesh,new T.AmbientLight(0xffffff,1.7));const sun=new T.DirectionalLight(0xffffff,1.95);sun.position.set(-4,3,4);town.add(sun)
}
if(renderer){renderer.autoClear=false;city();sky.querySelectorAll("g[id],:scope > path:first-of-type").forEach(el=>el.remove())}
let mobile,unit,zoom=false,cx,cy,size=1,prevTime=0,cityX=0;
function resize(){
 let a=innerWidth/innerHeight;mobile=a<=1;unit=mobile?Math.min(innerWidth*.147,innerHeight*.082):Math.min(innerWidth*.095,innerHeight*.137);
 label();cam.aspect=street.aspect=a;cam.position.z=9.6;
 cam.fov=2*Math.atan(innerHeight/(2*unit*cam.position.z))*180/Math.PI;
 cam.updateProjectionMatrix();street.updateProjectionMatrix();
 renderer?.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer?.setSize(innerWidth,innerHeight);
}
const hint=$('#hint');
onresize=resize;resize();

function tick(t){
 requestAnimationFrame(tick);
 let dt=Math.min(50,t-prevTime);prevTime=t;
 if(dlg.open)return;
 let ease=reduce?1:1-Math.exp(-dt/85),q=reduce?0:Math.sin(t*.002);
 hold=drag?.face&&!drag.moved?Math.min(1,Math.max(0,(t-drag.time-150)/450)):0;
 hint.style.setProperty('--hold',hold*100+'%');
 burst*=Math.exp(-dt/185);
 cx=innerWidth*(zoom?.5:mobile?.54:.69);cy=innerHeight*(zoom?.48:mobile?.313:.452);
 cam.setViewOffset(innerWidth,innerHeight,innerWidth/2-cx,innerHeight/2-cy,innerWidth,innerHeight);
 size+=((zoom?Math.min(innerWidth*.18,innerHeight*.15)/unit:1)-size)*ease;
 rig.scale.setScalar(size*(1-hold*.04));
 rig.position.y=q*.039;
 rig.rotation.y+=(yaw+x*.43-rig.rotation.y)*ease;rig.rotation.x+=(pitch+y*.47-rig.rotation.x)*ease;
 key.position.x=-3+x*6;
 if(!drag?.face)speed*=Math.exp(-dt/480);
 if(!drag?.face)spin+=dt*((running&&!reduce?-.00033:0)+speed);
 flip+=(flipTarget-flip)*(reduce?1:1-Math.exp(-dt/133));
 disc.rotation.set(0,flip,spin,'YXZ');
 disc.position.z=.16+Math.abs(Math.sin(flip))*2+burst*.65;
 disc.position.x=burst*.64;
 pivot.rotation.z+=((drag?.face||!running||Math.abs(flipTarget-flip)>.08||burst>.05?.48:-.19)-pivot.rotation.z)*ease;
 pivot.position.z=.39+Math.abs(Math.sin(flip))*1.4+burst*.71;
 sleeve.position.x=-.94-burst*.74;sleeve.rotation.z=.23+burst*.4;
 cityX+=((x*1.3+Math.sin(yaw)*.75)-cityX)*ease;
 if(renderer){
  street.position.set(cityX,mobile?1.45:.54,9.8);street.lookAt(cityX*.52,(mobile?1.5:.02)+y*.32,0);
  renderer.clear();renderer.render(town,street);renderer.clearDepth();renderer.render(scene,cam)
 }else drawFlat()
}
requestAnimationFrame(tick);
function hit(freq=300){
 if(!sfx)return;
 audio??=new AudioContext();audio.resume();let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 a.type='triangle';a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(48,t+.1);g.gain.value=.22;g.gain.exponentialRampToValueAtTime(.001,t+.13);a.connect(g).connect(audio.destination);a.start();a.stop(t+.14)
}
function change(d){
 drag=null;
 model=(model+d+3)%3;hit();burst=reduce?0:.9;spin=0;speed=0;artwork();label();
 $('#model').textContent=models[model];$('#num').textContent='0'+(model+1);$('.line i').style.width=(model+1)*100/3+'%';
}
function side(){alt=!alt;flipTarget=alt?Math.PI:0;tip.color.set(alt?'#ac76ff':'#ff1835');document.body.classList.toggle('alt',alt);artwork();label();hit(420)}
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);
$('#sound').onclick=e=>{sfx=!sfx;e.currentTarget.setAttribute('aria-pressed',sfx);e.currentTarget.innerHTML='<i>▮▮▮</i> SFX '+(sfx?'ON':'OFF');hit(800)}
function label(){
 const sideName=alt?'A':'B';
 hint.textContent=zoom?'✕　退出检视':(mobile?'⊕ 放大唱片':'⊕　放大检视'); $('#flipSide').textContent='↻  SIDE '+sideName;$('#play').textContent=running?'Ⅱ':'▶';$('#play').setAttribute('aria-label',running?'暂停旋转':'开始旋转')
}
function inspect(){
 zoom=!zoom;x=y=0;document.body.classList.toggle('zoom',zoom);yaw=-.29;pitch=.24;hit(660);label()
}
function toggle(){running=!running;speed=0;hit(260);label()}
$('#play').onclick=toggle;$('#flipSide').onclick=side;
hint.onclick=inspect;label();
function overDisc(e){
 if(!cx)return false;
 return Math.hypot((e.clientX-cx)/(unit*size*1.94),(e.clientY-cy)/(unit*size*1.9))<=1
}
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,face:overDisc(e),x:e.clientX,y:e.clientY,time:performance.now(),angle:Math.atan2(cy-e.clientY,e.clientX-cx),last:performance.now()};
 hit(140)
}
window.addEventListener('pointermove',e=>{
 if(!e.isPrimary||dlg.open)return;
 if(!reduce&&!zoom&&e.pointerType==='mouse'){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
 if(drag?.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>7)drag.moved=true;
 if(!drag.moved)return;
 if(drag.face){
  const angle=Math.atan2(cy-e.clientY,e.clientX-cx),now=performance.now();
  const delta=Math.atan2(Math.sin(angle-drag.angle),Math.cos(angle-drag.angle))*(alt?-1:1);
  spin+=delta;speed=reduce?0:Math.max(-.014,Math.min(.014,delta/Math.max(12,now-drag.last)));
  drag.angle=angle;drag.last=now;
  if(sfx&&Math.abs(delta)>.07&&now-(drag.clickAt||0)>90){hit(170+Math.abs(delta)*380);drag.clickAt=now}
 }else if(!reduce){x=Math.max(-1.25,Math.min(1.25,dx/unit));y=dy/innerHeight}
});
function release(e){
 if(!drag||e&&e.pointerId!==drag.id)return;
 const last=drag;drag=null;
 if(!last.face){x=y=0;return}
 if(!last.moved&&e?.type==='pointerup'){
  if(performance.now()-last.time>=600)side();else toggle()
 }else{
  if(performance.now()-last.last>110)speed=0;hit(190)
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
window.addEventListener('blur',()=>release());
canvas.oncontextmenu=e=>e.preventDefault();
let project=0,page=-1;
const cases=[['VIATOR','浮世行记 · 将札记、作品与昼夜变化装订成一本互动图册。','#123ebf','#fff','viator'],['P6R','FORM IN MOTION · 用塔罗、唱片与动态字体组织个人档案。','#071024','#d7ff00','P6R'],['R09','第九号叛逆者 · 拖动黑胶搓碟，长按松手翻面。',k,'#f31633','']];
function show(i){
 release();const focusId=document.activeElement.id;
 page=i;hit(540);const titles=['WORKS','PROFILE','SKILLS','LAB','CONTACT'];
 inner.innerHTML='<h2>'+titles[i]+'</h2>';
 if(i===0){
 let [title,desc,tone,paper,url]=cases[project];
 inner.innerHTML+='<div id="card" style="--tone:'+tone+';--paper:'+paper+'">'+title+'</div><p>0'+(project+1)+' / 03　'+desc+'</p><button id="back" aria-label="上个项目">←</button><button id="forward" aria-label="下个项目">→</button>'+(url?'<a href="https://fanyuj1u.github.io/'+url+'/" target="_blank" rel="noopener">打开站点 ↗</a>':'<button id="home">体验黑胶 ↗</button>');
 $('#back').onclick=()=>turn(-1);$('#forward').onclick=()=>turn(1);if(!url)$('#home').onclick=()=>dlg.close();
 if(!reduce)$('#card').animate([{opacity:0,transform:'perspective(850px) rotateY(72deg)'},{}],{duration:420,easing:'ease-out'})
 }else if(i===1){
 inner.innerHTML+='<p>李昊哲　/　凡羽九　·　SIDE '+(alt?'B':'A')+'</p><p>'+(alt?'我用代码做视觉实验。在《浮世行记》里，我把夜晚放进音乐的第 34 秒。在这里，你可以转动黑胶，翻到我的另一面。':'视觉设计师，数字媒体艺术专业。我做品牌、电商和线下陈列，也把平面设计中的构图、字形和色彩带进可以操作的网页。')+'</p><button id="flip">切换 SIDE '+(alt?'A':'B')+' ↻</button>';$('#flip').onclick=()=>{side();show(1)}
 }else if(i===2)inner.innerHTML+=['品牌与电商视觉　/　Photoshop · Figma','影像与生成工作流　/　Veo · Seedance','交互原型　/　Codex · Antigravity','空间陈列　/　KT 板与活动物料'].map((v,j)=>'<article><span>0'+(j+1)+'</span>'+v+'</article>').join('');
 else if(i===3){inner.innerHTML+='<p>唱片架　/　拖动搓碟，点按暂停旋转，长按翻面。选择一张封套换碟。</p>'+models.map((m,j)=>'<button data-model="'+j+'">'+m+'</button>').join('');inner.querySelectorAll('button').forEach(b=>b.onclick=()=>{change(+b.dataset.model-model);dlg.close()})}
 else inner.innerHTML+='<p>品牌视觉、互动网站与创意合作</p><p>lifanyujiu@gmail.com</p><a href="mailto:lifanyujiu@gmail.com">EMAIL ↗</a><a href="https://github.com/FanYUJ1U" target="_blank" rel="noopener">GITHUB ↗</a>';
 if(!dlg.open)dlg.showModal();else (document.getElementById(focusId)||inner.querySelector("button"))?.focus({preventScroll:true});dlg.scrollTop=0
}
function turn(d){project=(project+d+3)%3;show(0)}
$('#logo').onclick=()=>{if(zoom)inspect();if(alt)side();change(-model)}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(+b.dataset.page));
$('#close').onclick=()=>dlg.close();dlg.onclose=()=>{page=-1;hit(180)};
dlg.onclick=e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()};
onkeydown=e=>{if(e.key==='Escape'&&!dlg.open&&zoom)inspect();
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 let d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){if(!dlg.open)change(d);else if(!page)turn(d)}};

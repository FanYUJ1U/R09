const $=s=>document.querySelector(s), k='#0e0d12',w='#fff5df',red='var(--r)',sky=$('#sky'),canvas=$('#world'),dlg=$('#room'),inner=$('#inner'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
let rpm=33,armAngle=-.128,orbit=0,velocity=0,lightLevel=1;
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
let buildings,windows3D=[],pulseAt=-1,pulseX=0,nightTint=false;
function lightCity(t){
 if(!buildings)return;
 const dt=t-pulseAt;
 if(pulseAt<0&&nightTint===alt)return;
 const changed=nightTint!==alt;
 nightTint=alt;
 for(const lamp of windows3D){
  const age=dt-Math.abs(lamp.x-pulseX)*87;
  const lit=pulseAt>0&&age>0&&age<480;
  if(lamp.lit===lit&&!changed)continue;
  lamp.lit=lit;buildings.setColorAt(lamp.i,rgb(lit?'#fffade':alt&&lamp.c!==w?'#ae65ff':lamp.c))
 }
 buildings.instanceColor.needsUpdate=true;
 if(dt>3100)pulseAt=-1
}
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
 buildings=mesh;const matrix=new T.Matrix4();
 blocks.forEach(([a,b,z,l,h,d,c],i)=>{
  if(d<.02)windows3D.push({i,x:a,c,lit:false});mesh.setMatrixAt(i,matrix.makeScale(l,h,d).setPosition(a,b,z));mesh.setColorAt(i,rgb(c))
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
 if(express.open)return;
 if(page===5){drawStreet(dt);return}
 if(page>0&&page!==3)return;
 let ease=reduce?1:1-Math.exp(-dt/85),q=reduce?0:Math.sin(t*.002);
 hold=drag?.face&&!drag.moved?Math.min(1,Math.max(0,(t-drag.time-150)/450)):0;
 hint.style.setProperty('--hold',hold*100+'%');
 burst*=Math.exp(-dt/185);
 const tx=innerWidth*(page===3?(mobile?.51:.708):zoom?.5:mobile?.54:.69);
 const ty=innerHeight*(page===3?(mobile?.294:.493):zoom?.48:mobile?.313:.452);
 cx=cx==null?tx:cx+(tx-cx)*ease;cy=cy==null?ty:cy+(ty-cy)*ease;
 cam.setViewOffset(innerWidth,innerHeight,innerWidth/2-cx,innerHeight/2-cy,innerWidth,innerHeight);
 size+=((zoom?Math.min(innerWidth*.18,innerHeight*.15)/unit:1)-size)*ease;
 rig.scale.setScalar(size*(1-hold*.04)*(page===3&&mobile?.87:1));
 rig.position.y=q*.039;
 rig.rotation.y+=(yaw+x*(page===3?.12:.43)-rig.rotation.y)*ease;rig.rotation.x+=(pitch+y*.47-rig.rotation.x)*ease;
 key.position.x=-3+x*6;key.intensity=lightLevel*2.6;
 if(!drag?.face)speed*=Math.exp(-dt/480);
 if(!drag?.face)spin+=dt*((running&&!reduce?-.00033*rpm/33:0)+speed);
 flip+=(flipTarget-flip)*(reduce?1:1-Math.exp(-dt/133));
 disc.rotation.set(0,flip,spin,'YXZ');
 disc.position.z=.16+Math.abs(Math.sin(flip))*2+burst*.65;
 disc.position.x=burst*.64;
 const pose=drag?.arm?armAngle:drag?.face||!running||Math.abs(flipTarget-flip)>.08||burst>.05?.48:armAngle;
 pivot.rotation.z+=(pose-pivot.rotation.z)*ease;
 if(!meter.hidden){
  const watch=rig.localToWorld(new T.Vector3(1.79,1.25,.4)).project(cam);
  meter.style.left=Math.min(innerWidth-60,Math.max(60,(watch.x+1)*innerWidth/2))+'px';
  meter.style.top=Math.max(66,(1-watch.y)*innerHeight/2-45)+'px'
 }
 pivot.position.z=.39+Math.abs(Math.sin(flip))*1.4+burst*.71;
 sleeve.position.x=-.94-burst*.74;sleeve.rotation.z=.23+burst*.4;
 velocity*=Math.exp(-dt/310);if(!drag)orbit=Math.max(-12,Math.min(12,orbit+velocity*dt));
 cityX+=((orbit+x*1.3+Math.sin(yaw)*.75)-cityX)*ease;
 travel+=((page===0?1:0)-travel)*(reduce?1:1-Math.exp(-dt/210));
 if(renderer){
  street.position.set(cityX,(mobile?1.45:.54)-travel*1.8,9.8-travel*3.1);street.lookAt(cityX*.79,(mobile?1.5:.02)+y*.32-travel*2.3,0);
  lightCity(t);renderer.clear();renderer.render(town,street);renderer.clearDepth();if(page===0)displayPosters(t,dt);else renderer.render(scene,cam)
 }else if(page!==0)drawFlat();else canvas.getContext("2d")?.clearRect(0,0,canvas.width,canvas.height)
}
function hit(freq=300){
 if(!sfx)return;
 audio??=new AudioContext();audio.resume();let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 a.type='triangle';a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(48,t+.1);g.gain.value=.22;g.gain.exponentialRampToValueAtTime(.001,t+.13);a.connect(g).connect(audio.destination);a.start();a.stop(t+.14)
}
function change(d){
 drag=null;
 model=(model+d+3)%3;hit();burst=reduce?0:.9;spin=0;speed=0;artwork();label();syncLab();
 $('#model').textContent=models[model];$('#num').textContent='0'+(model+1);$('.line i').style.width=(model+1)*100/3+'%';
}
function side(){alt=!alt;flipTarget=alt?Math.PI:0;tip.color.set(alt?'#ac76ff':'#ff1835');document.body.classList.toggle('alt',alt);artwork();label();syncLab();hit(420)}
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);
$('#sound').onclick=e=>{sfx=!sfx;e.currentTarget.setAttribute('aria-pressed',sfx);e.currentTarget.innerHTML='<i>▮▮▮</i> SFX '+(sfx?'ON':'OFF');hit(800)}
function label(){
 const sideName=alt?'A':'B';
 hint.textContent=zoom?'✕　退出检视':(mobile?'⊕ 放大唱片':'⊕　放大检视'); $('#flipSide').textContent='↻  SIDE '+sideName;$('#play').textContent=running?'Ⅱ':'▶';$('#play').setAttribute('aria-label',running?'暂停旋转':'开始旋转')
}
function inspect(){
 zoom=!zoom;x=y=0;document.body.classList.toggle('zoom',zoom);yaw=-.29;pitch=.24;hit(660);label();readSpeed()
}
const meter=$('#meter');
function readSpeed(){
 meter.textContent=running?(rpm/33).toFixed(2)+'×':'STOP';
 meter.hidden=!zoom&&page!==3&&!drag?.arm;syncLab()
}
function setRPM(v){
 rpm=Math.round(Math.min(78,Math.max(12,v)));running=true;armAngle=.04-(rpm-12)*.008;
 readSpeed();label()
}
function toggle(){running=!running;speed=0;hit(260);label();readSpeed()}
$('#play').onclick=toggle;$('#flipSide').onclick=side;
hint.onclick=inspect;label();
const ray=new T.Raycaster();
function isArm(e){
 if(!renderer||burst>.12||Math.abs(flipTarget-flip)>.18)return false;
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);
 return ray.intersectObject(pivot,true).length>0
}
function overDisc(e){
 if(!cx)return false;
 return Math.hypot((e.clientX-cx)/(unit*size*1.94),(e.clientY-cy)/(unit*size*1.9))<=1
}
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 const arm=isArm(e);
 drag={id:e.pointerId,arm,face:!arm&&overDisc(e),orbit,rate:rpm,x:e.clientX,y:e.clientY,time:performance.now(),angle:Math.atan2(cy-e.clientY,e.clientX-cx),last:performance.now()};
 velocity=0;if(arm)readSpeed();hit(140)
}
window.addEventListener('pointermove',e=>{
 if(express.open||!e.isPrimary||page>0&&page!==3)return;
 if(!drag&&e.pointerType==="mouse"&&e.target===canvas)canvas.style.cursor=isArm(e)?"ew-resize":"grab";
 if(!reduce&&!zoom&&!drag?.arm&&e.pointerType==='mouse'){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
 if(drag?.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>7)drag.moved=true;
 if(!drag.moved)return;
 if(drag.arm){
  const before=rpm;setRPM(drag.rate-dx*55/(unit*size)+dy*9/unit);
  if(Math.floor(before/10)!==Math.floor(rpm/10))hit(420+rpm*3)
 }else if(drag.face){
  const angle=Math.atan2(cy-e.clientY,e.clientX-cx),now=performance.now();
  const delta=Math.atan2(Math.sin(angle-drag.angle),Math.cos(angle-drag.angle))*(alt?-1:1);
  spin+=delta;speed=reduce?0:Math.max(-.014,Math.min(.014,delta/Math.max(12,now-drag.last)));
  drag.angle=angle;drag.last=now;
  if(sfx&&Math.abs(delta)>.07&&now-(drag.clickAt||0)>90){hit(170+Math.abs(delta)*380);drag.clickAt=now}
 }else{
  const next=Math.max(-12,Math.min(12,drag.orbit-dx*3/unit));
  const now=performance.now();velocity=reduce?0:Math.max(-.012,Math.min(.012,(next-orbit)/Math.max(16,now-drag.last)));drag.last=now;orbit=next
 }
});
function release(e){
 if(!drag||e&&e.pointerId!==drag.id)return;
 const last=drag;drag=null;
 if(last.arm){if(!last.moved&&e?.type==='pointerup')toggle();readSpeed();return}
 if(!last.face){
  if(!last.moved&&buildings&&e?.type==='pointerup'){
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),street);
   const building=ray.intersectObject(buildings,false)[0];
   if(building){pulseX=building.point.x;pulseAt=performance.now();hit(570)}
  }
  if(performance.now()-last.last>110)velocity=0;x=y=0;return
 }
 if(!last.moved&&e?.type==='pointerup'){
  if(performance.now()-last.time>=600)side();else toggle()
 }else{
  if(performance.now()-last.last>110)speed=0;hit(190)
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
window.addEventListener('blur',()=>release());
canvas.oncontextmenu=e=>e.preventDefault();

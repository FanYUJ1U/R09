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
const mask=new T.Group(),models=['RAVEN','VIPER','CROWN'];
scene.add(mask);
let renderer,parts=[],model=0,x=0,y=0,yaw=-.37,pitch=.06,drag=null,hold=0,burst=0,alt=false,sfx=false,audio;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){}
const V=T.Vector3, black='#0a0911', iron='#2e2c39',silver='#bbb4ad',bone='#fff4d9',gold='#ffc45c';
const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,specular:0x252330,shininess:22});
scene.add(new T.HemisphereLight(0xfffbff,0xffddd7,1.68));
function light(a,b,c,color,power){
 const l=new T.DirectionalLight(color,power);l.position.set(a,b,c);scene.add(l);return l;
}
const key=light(-3,5,5,0xfff6ed,2.05),rim=light(3,2,-3,0xff5164,3.1);
const colorCache=new Map();
function rgb(c){
 if(!colorCache.has(c))colorCache.set(c,new T.Color(c));
 return colorCache.get(c)
}
// Each armor piece has its own pivot, chamfer, sidewall and back.
let verts,colors;
function tri(a,b,c,color){
 verts.push(...a,...b,...c);
 const {r,g,b:blue}=rgb(color);for(let i=0;i<3;i++)colors.push(r,g,blue)
}
function finish(g){
 g.computeVertexNormals();g.computeBoundingBox();
 const v=g.boundingBox.getCenter(new V());g.translate(-v.x,-v.y,-v.z);
 const m=new T.Mesh(g,metal);m.home=v;m.fly=v.clone().normalize().multiplyScalar(.7+rnd()*1.75);
 if(!renderer){
  const c=new T.Color();m.faceColors=[];
  for(let i=0;i<g.attributes.color.count;i+=3)m.faceColors.push(c.fromBufferAttribute(g.attributes.color,i).getStyle())
 }
 m.spin=rnd()*3-1.5;m.position.copy(v);mask.add(m);parts.push(m);return m
}
function panel(c,points,depth=.1,bevel=.08,rise=.06){
 verts=[];colors=[];
 let mid=new V();points.forEach(p=>mid.add(new V(...p)));mid.divideScalar(points.length);
 const top=points.map(a=>{let v=new V(...a).lerp(mid,bevel);v.z+=Math.max(-.038,Math.min(.038,depth*.42));return v.toArray()});
 const rear=points.map(([a,b,z])=>[a*.98,b*.98,z-depth]);
 const peak=[mid.x,mid.y,mid.z+rise+Math.max(-.038,Math.min(.038,depth*.42))];
 points.forEach((p,i)=>{
  const j=(i+1)%points.length;
  tri(top[i],top[j],peak,c);
  tri(p,points[j],top[i],black);tri(top[i],points[j],top[j],black);
  tri(p,rear[i],points[j],iron);tri(rear[i],rear[j],points[j],iron);
  if(i>0&&j)tri(rear[0],rear[j],rear[i],black)
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));finish(g)
}
function solid(g,c,a,b,z,rot=0){
 g=g.index?g.toNonIndexed():g;g.rotateY(rot);g.translate(a,b,z);
 const arr=new Float32Array(g.attributes.position.count*3);
 for(let i=0;i<arr.length;i+=3)rgb(c).toArray(arr,i);
 g.setAttribute('color',new T.BufferAttribute(arr,3));finish(g)
}
function build(){
 parts.forEach(p=>{mask.remove(p);p.geometry.dispose()});parts=[];
 const r=alt?'#ae60ff':'#ff1235',main=model===1?'#454150':bone,trim=model===2?gold:r;
 rim.color.set(alt?'#904af9':'#ff5164');
 solid(new T.SphereGeometry(1,20,14).scale(1.02,1.16,.88),black,0,.02,-.04);
 for(let s of [-1,1]){
 const P=(c,pts,...params)=>panel(c,pts.map(([a,b,z])=>[a*s,b,z]),...params);
 // Wrap the occipital plates around the shell.
 for(let j=0;j<5;j++){
  let b=.82-j*.37;
  P(j===1?trim:iron,[[.018,b+.23,-.99],[.85,b+.09,-.65],[.97,b-.15,-.46],[.39,b-.25,-.84],[.02,b-.13,-1]],-.12,.09,-.13)
 }
 for(const [rad,pos,c] of [[.57,1,black],[.49,1.06,trim],[.45,1.1,iron],[.33,1.14,black],[.24,1.18,gold],[.175,1.21,black],[.11,1.24,r]]){
  solid(new T.CylinderGeometry(rad,rad,.09,16).rotateX(Math.PI/2),c,s*pos,.02,-.07,s*Math.PI/2)
 }
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4;
  solid(new T.OctahedronGeometry(.045),silver,1.17*s,.02+.39*Math.sin(a),-.07+.39*Math.cos(a))
 }
 // Swept feathers, viper fins or a fluted crown.
 for(let j=0;j<4;j++){
  const u=[2.38-j*.19,2.04-j*.14,1.2+j*.29][model],v=[1.59-j*.59,.85-j*.63,1.91-j*.48][model];
  let b=.62-j*.34;
  P(j%2===0?main:trim,[[.77,b,.39],[u,v,-.65],[1.44-j*.09,b-.41,-.25],[.86,b-.53,.32]],.17,.115,.09);
  P(black,[[.99,b-.16,.45],[u*.93,v-.1,-.43],[1.26,b-.24,.18]],.028,.04,.01)
 }
 P(main,[[0,1.31,.16],[.72,1.07,.23],[1.05,.68,.13],[.9,.36,.64],[.15,.11,1.03],[0,.46,1.03]],.29,.055,.15);
 P(trim,[[.12,.47,1.16],[.6,1.04,.52],[.46,.59,1.02]],.05,.12,.045);
 // Curved side returns anchor the face and the brow to the shell.
 P(iron,[[.88,.47,.71],[1.03,.55,.08],[1.04,-.47,.07],[.55,-1.01,.41],[.41,-.93,.93],[.75,-.21,1.04]],.17,.09,.09);
 for(let j=0;j<3;j++){
  let b=-.43-j*.13;
  P(trim,[[1.043,b,.24],[.93,b-.09,.69],[.93,b-.14,.69],[1.035,b-.06,.24]],.04,.04,.01)
 }
 P(black,[[.02,1.21,.25],[.39,.8,.94],[.28,-.07,1.21],[.02,-.42,1.15]],.37,.05,.1);
 P(iron,[[.01,-.41,1.12],[.49,-.36,1.04],[.46,-1.04,.77],[.02,-1.22,.43]],.47,.05,.02);
 // Raised eyebrow guards taper toward the temple.
 P(black,[[.04,.07,1.17],[.9,.55,.79],[1.3,.48,.31],[.79,-.37,.87],[.25,-.45,1.14]],.27,.04,.08);
 P(r,[[.105,-.065,1.35],[1.09,.34,.91],[.79,-.105,1.14],[.39,-.24,1.31]],.05,.05,.028);
 P('#fff8cf',[[.23,-.067,1.45],[.93,.195,1.13],[.67,-.062,1.33],[.39,-.145,1.41]],.025,0,.005);
 P(black,[[.47,.054,1.43],[.59,.105,1.39],[.52,-.16,1.45]],.018,0,0);
 P(main,[[.01,.02,1.39],[.35,.39,1.17],[1.63,model===1?.58:1.08,.07],[.99,.38,.99]],.11,.08,.08);
 P(trim,[[.1,.068,1.46],[1.38,.79,.55],[.94,.43,1.06]],.03,.09,.019);
 P(main,[[.18,-.315,1.21],[.72,-.21,1.17],[1.28,.145,.63],[.91,-.57,.72],[.54,-.82,.88]],.15,.075,.09);
 P(trim,[[.32,-.35,1.36],[1.1,-.068,.97],[.66,-.41,1.24]],.022,.06,.014);
 for(let j=0;j<3;j++){
  const b=-.49-j*.178;
  P(j===1?trim:main,[[.41,b,1.12],[1.04,b+.15,.68],[.7,b-.27,.69],[.34,b-.33,1]],.13,.12,.039)
 }
 if(model===1)P(bone,[[.37,-.75,1.27],[.72,-.59,1.11],[.4,-1.55,1.15]],.1,.11,.075);
 if(model===2)P(gold,[[.04,.77,1.11],[.46,2,.06],[.63,1.04,.73],[.32,.49,1.07]],.17,.1,.09);
 for(let j=0;j<3;j++)solid(new T.OctahedronGeometry(.055),gold,s*(.71+j*.098),-.48+j*.056,1.095-j*.065);
 // Long central keel and engraved vents.
 let end=model===0?-1.51:-1.21;
 P(model===0?black:main,[[0,.01,1.49],[.29,-.47,1.35],[.26,-.92,1.22],[0,end,1.37]],.32,.065,.19);
 P(trim,[[0,-.12,1.58],[.075,-.5,1.64],[0,end+.06,1.46]],.055,.045,.01);
 for(let j=0;j<3;j++)P(model===0?gold:black,[[.101,-.54-j*.121,1.63],[.254,-.46-j*.118,1.45],[.14,-.61-j*.116,1.61]],.018,.04,.004)
 }
 // Red enamel seal on the rear spine.
 solid(new T.CylinderGeometry(.42,.42,.16,8).rotateX(Math.PI/2),black,0,0,-1.09);
 solid(new T.CylinderGeometry(.344,.344,.06,8).rotateX(Math.PI/2),gold,0,0,-1.185);
 solid(new T.CylinderGeometry(.313,.313,.05,8).rotateX(Math.PI/2),black,0,0,-1.23);
 solid(new T.TorusGeometry(.112,.043,6,12),r,.017,.071,-1.27);
 solid(new T.BoxGeometry(.085,.31,.05).rotateZ(-.34),r,-.066,-.081,-1.27);
 panel(black,[[0,1.45,.31],[.28,.82,1.03],[0,.11,1.41],[-.28,.82,1.03]],.39,.08,.13);
 panel(gold,[[0,1.2,.89],[.165,.76,1.28],[0,.36,1.44],[-.165,.76,1.28]],.21,.1,.08);
 panel(r,[[0,1.08,1.12],[.103,.76,1.41],[0,.52,1.49],[-.103,.76,1.41]],.14,.04,.05);
}
build();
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
 let a=innerWidth/innerHeight;mobile=a<=1;unit=mobile?Math.min(innerWidth*.159,innerHeight*.096):Math.min(innerWidth*.109,innerHeight*.145);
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
 cx=innerWidth*(zoom?.5:mobile?.54:.69);cy=innerHeight*(zoom?.48:mobile?.314:.445);
 cam.setViewOffset(innerWidth,innerHeight,innerWidth/2-cx,innerHeight/2-cy,innerWidth,innerHeight);
 size+=((zoom?Math.min(innerWidth*.185,innerHeight*.17)/unit:1)-size)*ease;
 mask.scale.setScalar(size*(1-hold*.045));
 mask.position.y=q*.037;
 mask.rotation.y+=(yaw+x*.37-mask.rotation.y)*ease;mask.rotation.x+=(pitch+y*.23-mask.rotation.x)*ease;
 mask.rotation.z=-.098+q*.024;
 key.position.x=-3+x*6;
 const n=reduce?0:hold*.38+burst;
 parts.forEach(m=>{m.position.copy(m.home).addScaledVector(m.fly,n);m.rotation.y=n*m.spin;m.rotation.z=n*m.spin*.45});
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
 model=(model+d+3)%3;hit();burst=reduce?0:.97;build();yaw=-.37;pitch=.06;label();
 $('#model').textContent=models[model];$('#num').textContent='0'+(model+1);$('.line i').style.width=(model+1)*100/3+'%';
}
function side(){alt=!alt;document.body.classList.toggle('alt',alt);change(0)}
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);
$('#sound').onclick=e=>{sfx=!sfx;e.currentTarget.setAttribute('aria-pressed',sfx);e.currentTarget.innerHTML='<i>▮▮▮</i> SFX '+(sfx?'ON':'OFF');hit(800)}
function label(){
 const sideName=alt?'A':'B';
 hint.textContent=zoom?'✕　退出检视':(mobile?'⊕ 检视 / 长按切换 '+sideName:'⊕　检视　 /　 长按面具切换 SIDE '+sideName)
}
function inspect(){
 zoom=!zoom;x=y=0;document.body.classList.toggle('zoom',zoom);yaw=-.37;pitch=.06;hit(660);label()
}
hint.onclick=inspect;label();
function overFace(e){
 if(!cx)return false;
 return Math.hypot((e.clientX-cx)/(unit*size*2.28),(e.clientY-cy)/(unit*size*1.9))<=1
}
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,face:overFace(e),x:e.clientX,y:e.clientY,time:performance.now(),yaw,pitch};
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
  yaw=drag.yaw+dx/unit*1.42;pitch=Math.max(-1.04,Math.min(1.04,drag.pitch+dy/unit*.52))
 }else if(!reduce){x=Math.max(-1.25,Math.min(1.25,dx/unit));y=dy/innerHeight}
});
function release(e){
 if(!drag||e&&e.pointerId!==drag.id)return;
 const last=drag;drag=null;
 if(!last.face){x=y=0;return}
 if(!last.moved&&e?.type==='pointerup'){
  if(performance.now()-last.time>=600)side();else change(1)
 }else if(!zoom){
  yaw=Math.round(yaw/6.283)*6.283-.37;pitch=.06;hit(190)
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
window.addEventListener('blur',()=>release());
canvas.oncontextmenu=e=>e.preventDefault();
let project=0,page=-1;
const cases=[['VIATOR','浮世行记 · 将札记、作品与昼夜变化装订成一本互动图册。','#123ebf','#fff','viator'],['P6R','FORM IN MOTION · 用塔罗、唱片与动态字体组织个人档案。','#071024','#d7ff00','P6R'],['R09','第九号叛逆者 · 试着按住面具，松手切换另一面。',k,'#f31633','']];
function show(i){
 release();const focusId=document.activeElement.id;
 page=i;hit(540);const titles=['WORKS','PROFILE','SKILLS','LAB','CONTACT'];
 inner.innerHTML='<h2>'+titles[i]+'</h2>';
 if(i===0){
 let [title,desc,tone,paper,url]=cases[project];
 inner.innerHTML+='<div id="card" style="--tone:'+tone+';--paper:'+paper+'">'+title+'</div><p>0'+(project+1)+' / 03　'+desc+'</p><button id="back" aria-label="上个项目">←</button><button id="forward" aria-label="下个项目">→</button>'+(url?'<a href="https://fanyuj1u.github.io/'+url+'/" target="_blank" rel="noopener">打开站点 ↗</a>':'<button id="home">体验面具 ↗</button>');
 $('#back').onclick=()=>turn(-1);$('#forward').onclick=()=>turn(1);if(!url)$('#home').onclick=()=>dlg.close();
 if(!reduce)$('#card').animate([{opacity:0,transform:'perspective(850px) rotateY(72deg)'},{}],{duration:420,easing:'ease-out'})
 }else if(i===1){
 inner.innerHTML+='<p>李昊哲　/　凡羽九　·　SIDE '+(alt?'B':'A')+'</p><p>'+(alt?'我用代码做视觉实验。在《浮世行记》里，我把夜晚放进音乐的第 34 秒。在这里，你可以亲手拆开我的面具。':'视觉设计师，数字媒体艺术专业。我做品牌、电商和线下陈列，也把平面设计中的构图、字形和色彩带进可以操作的网页。')+'</p><button id="flip">切换 SIDE '+(alt?'A':'B')+' ↻</button>';$('#flip').onclick=()=>{side();show(1)}
 }else if(i===2)inner.innerHTML+=['品牌与电商视觉　/　Photoshop · Figma','影像与生成工作流　/　Veo · Seedance','交互原型　/　Codex · Antigravity','空间陈列　/　KT 板与活动物料'].map((v,j)=>'<article><span>0'+(j+1)+'</span>'+v+'</article>').join('');
 else if(i===3){inner.innerHTML+='<p>面具实验室　/　拖动旋转，点按换形，长按后松手切换配色。</p>'+models.map((m,j)=>'<button data-model="'+j+'">'+m+'</button>').join('');inner.querySelectorAll('button').forEach(b=>b.onclick=()=>{change(+b.dataset.model-model);dlg.close()})}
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
// Painter fallback preserves rotation on devices without WebGL.
function drawFlat(){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 ctx.clearRect(0,0,innerWidth,innerHeight);mask.updateMatrixWorld();
 const faces=[],v=new T.Vector3();
 for(const m of parts){
  const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i+=3){
   let z=0,path=new Path2D();
   for(let j=i;j<i+3;j++){
    v.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);z+=v.z;
    path.lineTo(cx+v.x*unit,cy-v.y*unit)
   }
   faces.push({z,path,color:m.faceColors[i/3]})
  }
 }
 faces.sort((a,b)=>a.z-b.z).forEach(f=>{ctx.fillStyle=f.color;ctx.fill(f.path)})
}

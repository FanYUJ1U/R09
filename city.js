// R09 night line. One looping rail, three stations, full-size 3D scenery.
const lineScene=new T.Scene(),rideCam=new T.PerspectiveCamera(45,1,.1,110);
const line={at:0,to:0,pan:null,clock:0,hover:0,last:-500,stations:[],ready:false};
const stationIndex=n=>((Math.round(n)%3)+3)%3;
function buildStreet(){
 if(line.ready||!renderer)return;
 line.ready=true;
 const blocks=[],ink='#100c19',white='#fff4d6',ruby='#ff183e';
 const box=(x,y,z,a,b,c,color)=>blocks.push({x,y,z,a,b,c,color});
 // Rooflines at three distinct depths, mechanical equipment and lit windows.
 for(let row=0;row<3;row++){
  const z=-25+row*9;
  for(let a=-18;a<17.85;){
   const width=Math.min(18-a,1+rnd()*2.6),h=(rnd()*6-1)-row*1.94;
   const wall=['#8b2442','#531530',ink][row];
   a+=width/2;box(a,h-10,z,width,20,2,wall);box(a,h+.18,z,width*.58,.36,1,wall);
   if(rnd()>.52){
    box(a,h+.8,z,.05,1.5,.05,wall);box(a,h+1.58,z,.09,.09,.09,white)
   }
   for(let j=-width/2+.21;j<width/2-.06;j+=.36){
    for(let i=0;i<11;i++)if(rnd()>.62)box(a+j,h-.4-i*.48,z+1.01,.17,.26,.018,rnd()>.82?white:ruby)
   }
   a+=width/2+.13
  }
 }
 // Repeat one three-stop skyline. The camera wraps by the same distance.
 const skyline=new T.Group();
 batch(blocks,skyline);blocks.length=0;
 for(let n=-3;n<=3;n++){
  const tile=skyline.clone();tile.position.x=n*36;lineScene.add(tile)
 }
 for(let a=-60;a<61;a+=3){
  box(a,-5,1,.26,5,.26,ink);
  for(let j=0;j<4;j++)box(a+j*.75,-2.75,1,.04,.64,.04,ink)
 }
 for(const h of [-2.45,-2.8,-3.11,-3.27])box(0,h,1,140,h===-3.11?.28:.046,.15,ink);
 box(0,-3.14,1.11,140,.045,.05,white);
 for(let a=-54;a<=54;a+=12){
  box(a,-.1,-1,.14,8,.14,ink);box(a,3.42,-1,1.1,.095,.18,ink);
  for(let i=0;i<2;i++){
   let pts=[];
   for(let j=0;j<=32;j++)pts.push(new T.Vector3(a+j*.375,3.4-i*.27-Math.sin(j*Math.PI/32)*(.85+i*.26),-1));
   lineScene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:ink})))
  }
 }
 function batch(items,parent){
  const group=new T.InstancedMesh(new T.BoxGeometry(),basic('#ffffff'),items.length);
  items.forEach(({x,y,z,a,b,c,color},i)=>{
   group.setMatrixAt(i,new T.Matrix4().makeScale(a,b,c).setPosition(x,y,z));group.setColorAt(i,rgb(color))
  });parent.add(group)
 }
 batch(blocks,lineScene);blocks.length=0;
 const train=line.train=new T.Group();lineScene.add(train);
 for(let n=0;n<4;n++){
  let a=n*3.23;
  box(a,0,0,3.16,.68,.53,ink);box(a,.03,.28,3.05,.49,.02,white);
  box(a,-.124,.32,3.05,.065,.02,ruby);
  for(let j=0;j<8;j++)box(a-1.31+.37*j,.093,.32,.29,.21,.02,j%3?ink:'#895236');
  box(a,.357,0,1.65,.08,.36,ink);
  for(let j of [-1,1]){
   box(a+j*.93,.02,.334,.32,.5,.02,ink);
   box(a+j*.93,.08,.35,.22,.22,.012,white);
  }
  if(n===3)box(a+1.52,-.08,.34,.12,.09,.02,white);
  for(let j of [-1,1])box(a+j,-.36,0,.42,.155,.39,ink);
 }
 batch(blocks,train);
 for(let i=0;i<3;i++){
  let stand=new T.Group();lineScene.add(stand);line.stations.push(stand);
  const rail=(a,b,d,x,y,z,color)=>mesh(stand,new T.BoxGeometry(a,b,d),basic(color),x,y,z);
  for(let j of [-1,1])rail(.15,4,.19,j*1.26,-3,-.15,ink);
  rail(4.3,4.3,.2,0,0,0,ink);rail(4.12,4.12,.035,0,0,.115,white);
  const sheet=mesh(stand,new T.PlaneGeometry(4,4),boards[i].material[4],0,0,.14);
  stand.userData.sheet=sheet;
  for(let j=-1;j<=1;j++){
   rail(.05,.22,.5,j*1.45,2.19,.15,ink);rail(.55,.17,.25,j*1.45,2.24,.4,ink);rail(.45,.075,.03,j*1.45,2.21,.535,white)
  }
 }
}
function drawStreet(dt){
 const {pan}=line,prev=line.at;
 if(!pan)line.at+=(line.to-line.at)*(reduce?1:1-Math.exp(-dt/185));
 const speed=reduce?0:Math.min(1,Math.abs(line.to-line.at)*1.6);
 if(!renderer)return;
 const aspect=innerWidth/innerHeight;
 const zoomOut=(mobile?Math.max(1.38,.64/aspect):1)+speed*.35;
 const center=(line.at-3*Math.round(line.at/3))*12;
 line.clock+=reduce?0:dt;
 rideCam.aspect=aspect;
 rideCam.position.set(center+1.35+x*.85, .5+y*.65+speed*1.2,9.6*zoomOut);
 rideCam.lookAt(center,0,0);rideCam.rotateZ(reduce?0:.038+Math.max(-.09,Math.min(.09,(prev-line.at)*1.4)));
 rideCam.setViewOffset(innerWidth,innerHeight,innerWidth*(mobile?0:-.176),innerHeight*(mobile?.157:.04),innerWidth,innerHeight);
 line.stations.forEach((b,i)=>{
  const idx=i+3*Math.round((line.at-i)/3);
  const gap=idx-line.at;
  const focus=T.MathUtils.smoothstep(1-Math.abs(gap),.29,.77);
  b.visible=focus>0;
  b.position.set(center+gap*12,-(1-focus)*4,0);
  b.rotation.y=-.16+x*.08+gap*.9;
  b.rotation.z=gap*.14;
  b.scale.setScalar(focus*(1+(i===stationIndex(line.at)?line.hover*.05:0)))
 });
 line.train.position.set(center+((line.clock*.0045+12)%44)-26,-2.58,1.5);
 renderer.clear();renderer.render(lineScene,rideCam)
}
function stationInfo(){
 const idx=stationIndex(line.to),[name,cn]=cases[idx];
 $('#stopInfo').innerHTML='<b>R09　/　NIGHT LINE　 ★　 0'+(idx+1)+'</b><h2>'+name+'</h2><h3>'+cn+'</h3>';
 document.querySelectorAll('[data-stop]').forEach((el,i)=>el.setAttribute('aria-pressed',i===idx));
 $('#sign').setAttribute('aria-label','查看 '+name+' 项目');
 if(!renderer)$('#sign').classList.add('flat');
 if(!renderer)$('#sign').style.backgroundImage='url('+boards[idx].material[4].map.image.toDataURL()+')';
 if(!reduce)Array.from($('#stopInfo').children).forEach((el,i)=>el.animate([
  {opacity:0,translate:'-32px 6px',rotate:'-5deg'},
  {opacity:1,translate:'5px 0',rotate:'1deg',offset:.74},
  {opacity:1,translate:'0 0',rotate:'0deg'}
 ],{duration:410,delay:i*55,easing:'ease-out',fill:'backwards'}))
}
function ride(d){
 line.pan=null;line.hover=0;line.to=Math.round(line.to)+d;
 if(Math.abs(line.to-line.at)>1.95)line.at=line.to-Math.sign(d);
 hit(290+stationIndex(line.to)*130);stationInfo()
}
function enterStation(){
 project=stationIndex(line.to);go(0)
}
function nightLine(){
 buildStreet();line.to=project;line.at=project-(reduce||!renderer?0:.57);line.pan=null;
 mount.innerHTML='<button id="sign"></button><div class="station"><div id="stopInfo" aria-live="polite"></div><button class="action" id="visit">进入作品　↗</button><div id="rail">'+cases.map(([name],i)=>'<button data-stop="'+i+'">'+name+'</button>').join('')+'</div><small>左右拖动街景　/　滚轮换站</small></div>';
 stationInfo();
 const sign=$('#sign');
 $('#visit').onclick=enterStation;
 document.querySelectorAll('[data-stop]').forEach((b,i)=>b.onclick=()=>ride((i-stationIndex(line.to)+4)%3-1));
 sign.onclick=e=>{if(!e.detail)enterStation()};
 sign.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  sign.setPointerCapture(e.pointerId);line.pan={x:e.clientX,y:e.clientY,start:line.at,id:e.pointerId}
 };
 sign.onpointermove=e=>{
  const p=line.pan;
  if(!p){if(!reduce){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}return}
  if(p.id===e.pointerId&&Math.abs(e.clientX-p.x)>3)line.at=p.start+Math.max(-1,Math.min(1,(p.x-e.clientX)/Math.min(innerWidth*.74,560)))
 };
 sign.onpointerup=e=>{
  const p=line.pan;if(!p||p.id!==e.pointerId)return;
  line.pan=null;
  const dx=p.x-e.clientX;
  if(Math.abs(dx)>33)ride(Math.sign(dx));
  else if(Math.hypot(dx,p.y-e.clientY)<8){
   if(!renderer){enterStation();return}
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),rideCam);
   if(Math.abs(line.to-line.at)<.35&&ray.intersectObject(line.stations[stationIndex(line.to)].userData.sheet,false).length)enterStation()
  }
 };
 sign.onpointercancel=sign.onlostpointercapture=()=>line.pan=null;
 sign.onpointerleave=()=>line.hover=0;
 sign.addEventListener('pointermove',e=>{
  if(!renderer||line.pan||reduce)return;
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),rideCam);
  line.hover=Math.abs(line.to-line.at)<.35&&ray.intersectObject(line.stations[stationIndex(line.to)].userData.sheet,false).length;
  sign.style.cursor=line.hover?'pointer':'grab'
 })
}

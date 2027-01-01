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
 for(const [index,color] of [ruby,'#8b2442','#531530',ink,white].entries()){
  const set=blocks.filter(b=>b.color===color);
  batch(set.map(b=>({...b,color:'#ffffff'})),skyline);
  skyline.children[index].material.color=mixed[index===4?1:index+2]
 }
 buildFlourishes();blocks.length=0;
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
 const {pan}=line;
 if(!pan){
  line.elapsed+=dt;
  const f=Math.min(1,line.elapsed/line.duration);
  line.at=reduce?line.to:line.from+(line.to-line.from)*f*f*(3-2*f)
 }
 if(line.tint!==line.at){tintCity();line.tint=line.at}
 const speed=reduce?0:Math.abs(Math.sin(Math.PI*line.at));
 if(!renderer)return;
 const aspect=innerWidth/innerHeight;
 const zoomOut=(mobile?Math.max(1.38,.64/aspect):1)+speed*.23;
 const center=(line.at-3*Math.round(line.at/3))*12;
 line.clock+=reduce?0:dt;
 rideCam.aspect=aspect;
 rideCam.position.set(center+1.35+x*.85, .5+y*.65+speed*1.2,9.6*zoomOut);
 rideCam.lookAt(center,0,0);rideCam.rotateZ(reduce?0:.038+.068*Math.sin(line.at*2*Math.PI));
 rideCam.setViewOffset(innerWidth,innerHeight,innerWidth*(mobile?0:-.176),innerHeight*(mobile?.157:.04),innerWidth,innerHeight);
 line.stations.forEach((b,i)=>{
  const idx=i+3*Math.round((line.at-i)/3);
  const gap=idx-line.at;
  const focus=T.MathUtils.smoothstep(1-Math.abs(gap),.29,.77);
  b.visible=focus>0;
  // Glide down like a plane, flip around a vertical edge, or spin up like vinyl.
  const lift=1-focus;
  b.position.set(center+gap*12,lift*(i===0?3.1:i===1?-1:-3.5),lift*.7);
  b.rotation.y=-.16+x*.08+gap*(i===1?3.4:.9);
  b.rotation.z=gap*(i===2?2.65:i===0?-.78:.14);
  b.scale.setScalar(focus*(1+(i===stationIndex(line.at)?line.hover*.05:0)))
 });
 flyBy(center);
 line.train.position.set(center+((line.clock*.0045+12)%44)-26,-2.58,1.5);
 renderer.clear();renderer.render(lineScene,rideCam)
}
function stationInfo(){
 const idx=stationIndex(line.to),[name,cn]=cases[idx];
 $('#stopInfo').innerHTML='<b>R09　/　'+districts[idx][6]+'　 ★　 0'+(idx+1)+'</b><h2>'+name+'</h2><h3>'+cn+'</h3>';
 document.querySelectorAll('[data-stop]').forEach((el,i)=>el.setAttribute('aria-pressed',i===idx));
 $('#sign').setAttribute('aria-label','查看 '+name+' 项目');
 if(!renderer){
  $('#sign').classList.add('flat');
  if(!reduce)$('#sign').animate([{opacity:.25,scale:'.84',rotate:['-9deg','6deg','-18deg'][idx]},{opacity:1,scale:'1',rotate:'0deg'}],{duration:520,easing:'ease-out'})
 }
 if(!renderer)$('#sign').style.backgroundImage='url('+boards[idx].material[4].map.image.toDataURL()+')';
 if(!reduce)Array.from($('#stopInfo').children).forEach((el,i)=>el.animate([
  {opacity:0,translate:'-32px 6px',rotate:'-5deg'},
  {opacity:1,translate:'5px 0',rotate:'1deg',offset:.74},
  {opacity:1,translate:'0 0',rotate:'0deg'}
 ],{duration:410,delay:i*55,easing:'ease-out',fill:'backwards'}))
}
function glide(){
 line.from=line.at;line.elapsed=0;
 line.duration=reduce?1:Math.min(960,330+530*Math.abs(line.to-line.at))
}
function ride(d){
 line.pan=null;line.hover=0;line.to=Math.round(line.to)+d;
 if(Math.abs(line.to-line.at)>1.65)line.to-=3*Math.sign(line.to-line.at);
 glide();
 hit(290+stationIndex(line.to)*130);stationInfo()
}
function enterStation(){
 project=stationIndex(line.to);go(0)
}
function nightLine(){
 buildStreet();line.to=project;line.at=project-(reduce||!renderer?0:.57);line.pan=null;glide();tintCity();line.tint=line.at;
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
  if(!reduce&&p.id===e.pointerId)line.at=p.start+Math.max(-1,Math.min(1,(p.x-e.clientX)/Math.min(innerWidth*.74,560)))
 };
 sign.onpointerup=e=>{
  const p=line.pan;if(!p||p.id!==e.pointerId)return;
  line.pan=null;
  const dx=p.x-e.clientX;
  if(Math.abs(dx)>33){line.to=Math.round(p.start);ride(Math.sign(dx))}
  else glide();
  if(Math.hypot(dx,p.y-e.clientY)<8){
   if(!renderer){enterStation();return}
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),rideCam);
   if(Math.abs(line.to-line.at)<.35&&ray.intersectObject(line.stations[stationIndex(line.to)].userData.sheet,false).length)enterStation()
  }
 };
 sign.onpointercancel=sign.onlostpointercapture=()=>{if(line.pan){line.pan=null;glide()}};
 sign.onpointerleave=()=>line.hover=0;
 sign.addEventListener('pointermove',e=>{
  if(!renderer||line.pan||reduce)return;
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),rideCam);
  line.hover=Math.abs(line.to-line.at)<.35&&ray.intersectObject(line.stations[stationIndex(line.to)].userData.sheet,false).length;
  sign.style.cursor=line.hover?'pointer':'grab'
 })
}
// Palette follows the continuous track coordinate, including a reversed drag.
const districts=[
 ['#ff966d','#fff3cb','#ffe4a1','#c85e64','#833c62','#2e1c45','纸飞机港'],
 ['#2047de','#a2e7ff','#69efff','#2536ab','#101e73','#070c31','星轨天台'],
 ['#f31633','#fff5df','#ff5260','#8b2442','#531530','#100c19','黑胶街区']
];
const inks=districts.map(d=>d.slice(0,6).map(rgb)),mixed=inks[0].map(c=>c.clone());
function tintCity(){
 const a=Math.floor(line.at),t=T.MathUtils.smoothstep(line.at-a,.08,.92);
 mixed.forEach((c,i)=>c.lerpColors(inks[stationIndex(a)][i],inks[stationIndex(a+1)][i],t));
 const style=document.body.style;
 ['--night','--moon','--lit'].forEach((key,i)=>style.setProperty(key,'#'+mixed[i].getHexString()));
 style.setProperty('--rush',reduce?0:Math.pow(Math.sin(Math.PI*line.at),4)*.78);
 style.setProperty('--spin',(-18+line.at*120)+'deg');
 style.setProperty('--orbit',1-.62*Math.max(0,1-Math.abs(line.at-1-3*Math.round((line.at-1)/3))));
}
// Print small pieces of scenery once and distribute them along each approach.
function buildFlourishes(){
 line.props=[];
 for(let i=0;i<3;i++){
  const {ctx:g,map}=paint(384);
  const fill=(points,color)=>{
   g.beginPath();points.forEach(([a,b])=>g.lineTo(a,b));g.closePath();
   g.fillStyle=color;g.fill();g.lineWidth=16;g.strokeStyle='#100c19';g.stroke()
  };
  const cream='#fff6dc',black='#100c19';
  if(i===0){
   fill([[-460,-120],[455,-241],[-279,248],[-260,36]],cream);
   fill([[-260,36],[455,-241],[-279,248]],'#ec6657');
   fill([[-155,80],[455,-241],[8,359]],cream)
  }else if(i===1){
   fill([[-227,-398],[227,-398],[227,398],[-227,398]],'#0c1861');
   g.strokeStyle='#9ceaff';g.lineWidth=12;g.strokeRect(-198,-365,396,730);
   g.scale(.87,1.45);circle(g,190,'#9ceaff',9);
   fill([[0,-161],[44,-37],[142,0],[44,37],[0,161],[-44,37],[-142,0],[-44,-37]],'#ffe988')
  }else{
   circle(g,433,black);circle(g,425,cream,12);
   for(let j=210;j<410;j+=30)circle(g,j,'#493549',7);
   circle(g,180,'#ff183e');
   fill(Array.from({length:10},(_,n)=>[Math.sin(n*Math.PI/5)*(n%2?65:157),-Math.cos(n*Math.PI/5)*(n%2?65:157)]),cream)
  }
  const mat=new T.MeshBasicMaterial({map,alphaTest:.35,side:T.DoubleSide});
  const geo=new T.PlaneGeometry(1,1);
  for(let j=0;j<8;j++)line.props.push({i,j,obj:mesh(lineScene,geo,mat,0,0,0)})
 }
}
function flyBy(center){
 const time=line.clock*.001;
 for(const {i,j,obj} of line.props){
  const gap=i+3*Math.round((line.at-i)/3)-line.at;
  obj.visible=Math.abs(gap)<.95;
  if(!obj.visible)continue;
  const sweep=Math.sin(Math.abs(gap)*Math.PI),side=j%2?1:-1;
  const scale=1-T.MathUtils.smoothstep(Math.abs(gap),.56,.95);
  const u=side*(mobile?1.25+(j%4)*.27:2.9+(j%4)*.39)+gap*9+Math.sin(time*.66+j)*.3;
  const h=mobile?(j%4<2?2.73:-2.5):[1.43,.82,-.8,-1.4,2.73,2.27,-1.97,.22][j];
  if(mobile&&j>=4&&sweep<.05){obj.visible=false;continue}
  obj.position.set(center+u,h+Math.sin(time+j)*.21+sweep*Math.cos(j*3.5),-.4+j*.19+sweep*3.8);
  obj.rotation.set(Math.sin(time+j)*.28,gap*5+j*.16+Math.sin(time*.72+j)*.29,side*.38+gap*3+(i===2?time*.5:Math.cos(time+j)*.24));
  obj.scale.setScalar(scale*(mobile&&j>=4?sweep:1)*((mobile?.37:.52)+.23*(j%3)+sweep*.69))
 }
}

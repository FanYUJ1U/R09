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
const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),mask=new T.Group(),models=['RAVEN','VIPER','CROWN'];
cam.position.z=20;scene.add(mask);
let renderer,parts=[],model=0,x=0,y=0,yaw=-.27,pitch=0,drag=null,hold=0,burst=0,swap=0,alt=false,sfx=false,audio;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){}
const paints=new Map();
function plate(color,...pts){
 const g=new T.BufferGeometry(),a=[];
 for(let i=1;i<pts.length-1;i++)a.push(...pts[0],...pts[i],...pts[i+1]);
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));
 if(!paints.has(color))paints.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 const m=new T.Mesh(g,paints.get(color));g.computeBoundingBox();const v=g.boundingBox.getCenter(new T.Vector3());g.translate(-v.x,-v.y,-v.z);
 m.home=v;m.fly=v.clone().normalize().multiplyScalar(1+rnd()*3);m.spin=rnd()*6-3;mask.add(m);parts.push(m)
}
function build(){
 parts.forEach(p=>{mask.remove(p);p.geometry.dispose()});parts=[];
 const r=alt?'#a367ff':'#fc1133',mid=alt?'#542096':'#a50222',grey='#aca69f';
 for(let s of [-1,1]){
 const p=(a,b,c)=>[a*s,b,c],A=p(0,1.14,.34),B=p(1.3,.7,0),C=p(1.15,-.36,.08),D=p(.48,-1.12,.34),E=p(0,model===1?-1.12:-1.57,.84),F=p(0,.04,1.28),G=p(.24,-.3,1.02),H=p(0,-.44,-.66);
 plate(k,A,B,C,D,E,F);plate(k,A,B,H);plate('#27242c',B,C,H);plate(k,C,D,E,H);
 const tip=p(model===1?2.18:1.66,model===1?.68:1.85,-.35);
 plate(k,tip,p(.18,.55,.86),p(.82,-.48,.48),p(1.45,.23,.03));
 plate(w,p(0,.83,.73),p(.54,.84,.68),p(.06,.21,1.27));
 plate(s===1?grey:w,A,p(0,.84,.74),p(.54,.85,.68));
 plate(k,p(0,1.24,.47),p(.12,.8,.84),p(0,.46,1.16));
 for(let n=0;n<4;n++){
 const u=model===2?1.05+n*.29:2.28-n*.27,v=(model===1?.65:1.48)-n*.48+(model===2?.54:0);
 let a=p(.1+n*.12,.16-.22*n,1.26-.1*n),b=p(u,v,-.15+n*.13),c=p(1.29-n*.1,.21-.28*n,.4+.05*n);
 plate(k,a,b,c,p(.54,-.6,.81));
 plate(n===1?r:w,p(.26+n*.12,.22-.22*n,1.24-.1*n),p(u-.17,v-.14,-.01+n*.13),p(1.17-n*.1,.29-.28*n,.57+.05*n));
 }
 plate(k,F,p(1.55,.6,.67),p(.86,-.63,.97),G);
 plate(r,p(.16,-.12,1.27),p(1.23,.35,.89),p(.78,-.14,1.14),p(.38,-.27,1.21));
 plate(w,p(.29,-.135,1.3),p(.94,.13,1.12),p(.57,-.12,1.27));
 plate(k,p(.58,.04,1.3),p(.71,.07,1.28),p(.59,-.19,1.32));
 plate(w,p(.24,-.36,1.1),p(1.31,-.22,.79),p(.49,-.94,.78));
 plate(s===1?grey:w,p(.45,-.88,.8),p(1.31,-.22,.79),p(.63,-1.16,.42));
 plate(k,p(.52,-.55,1.08),p(1.11,-.34,.92),p(.67,-.64,.97));
 plate(k,F,G,E);plate(s===1?mid:r,p(0,.04,1.33),p(.21,-.32,1.11),E);
 plate(s===1?k:w,p(.02,-.15,1.34),p(.07,-.34,1.29),p(.02,-.97,1.08));
 if(model===2)plate(r,A,p(.22,2.16,.21),p(.54,.8,.8));
 }
}
build();
let mobile,unit;
function resize(){
 let a=innerWidth/innerHeight;mobile=a<=1;unit=mobile?Math.min(innerWidth*.17,innerHeight*.111):Math.min(innerWidth*.124,innerHeight*.177);
 cam.right=innerWidth/2/unit;cam.left=-cam.right;cam.top=innerHeight/2/unit;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 renderer?.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer?.setSize(innerWidth,innerHeight);
 mask.position.x=cam.right*(mobile?.08:.38);
}
onresize=resize;resize();
function tick(t){
 let q=reduce?0:Math.sin(t*.002);
 hold=drag&&!drag.moved&&!reduce?Math.min(1,Math.max(0,(t-drag.time-250)/700)):0;
 burst*=.895;
 mask.position.y=cam.top*(mobile?.32:.08)+q*.06;
 mask.rotation.y+=(yaw+x*.24-mask.rotation.y)*.12;mask.rotation.x+=(pitch+y*.15-mask.rotation.x)*.12;
 mask.rotation.z=-.12+q*.025;
 parts.forEach(m=>{let n=hold*.48+burst;m.position.copy(m.home).addScaledVector(m.fly,n);m.rotation.y=n*m.spin;m.rotation.z=n*m.spin*.45});
 for(let i=0;i<2;i++)$('#blocks'+i).setAttribute('transform','translate('+((x*21+Math.sin(yaw)*35)*(i+1))+' 0)');
 if(renderer)renderer.render(scene,cam);else drawFlat();requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
function hit(freq=300){
 if(!sfx)return;
 audio??=new AudioContext();audio.resume();let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 a.type='triangle';a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(48,t+.1);g.gain.value=.22;g.gain.exponentialRampToValueAtTime(.001,t+.13);a.connect(g).connect(audio.destination);a.start();a.stop(t+.14)
}
function change(d){
 model=(model+d+3)%3;hit();burst=reduce?0:.97;build();yaw=-.27;pitch=0;
 $('#model').textContent=models[model];$('#num').textContent='0'+(model+1);$('.line i').style.width=(model+1)*100/3+'%';
}
function side(){alt=!alt;document.body.classList.toggle('alt',alt);change(0)}
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);
$('#sound').onclick=e=>{sfx=!sfx;e.currentTarget.setAttribute('aria-pressed',sfx);e.currentTarget.innerHTML='<i>▮▮▮</i> SFX '+(sfx?'ON':'OFF');hit(800)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,time:performance.now(),yaw,pitch};hit(140)}
window.addEventListener('pointermove',e=>{
 if(dlg.open)return;
 if(!reduce){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
 if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>6)drag.moved=true;
 yaw=drag.yaw+dx/unit*.86;pitch=Math.max(-.89,Math.min(.89,drag.pitch+dy/unit*.46));
});
canvas.onpointerup=()=>{if(!drag)return;if(!drag.moved)performance.now()-drag.time>600?side():change(1);else{yaw=Math.round(yaw/6.283)*6.283-.27;pitch=0;hit(190)}drag=null};
canvas.onpointercancel=()=>{drag=null;pitch=0;yaw=-.27};
let project=0,page=-1;
const cases=[['VIATOR','浮世行记 · 将札记、作品与昼夜变化装订成一本互动图册。','#123ebf','#fff','viator'],['P6R','FORM IN MOTION · 用塔罗、唱片与动态字体组织个人档案。','#071024','#d7ff00','P6R'],['R09','第九号叛逆者 · 试着按住面具，松手切换另一面。',k,'#f31633','']];
function show(i){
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
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function turn(d){project=(project+d+3)%3;show(0)}
$('#logo').onclick=()=>{if(alt)side();change(-model)}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(+b.dataset.page));
$('#close').onclick=()=>dlg.close();dlg.onclose=()=>{page=-1;hit(180)};
dlg.onclick=e=>{if(e.target===dlg&&!dlg.matches(':hover'))dlg.close()};
onkeydown=e=>{let d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){if(!dlg.open)change(d);else if(!page)turn(d)}};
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
    path.lineTo(innerWidth/2+v.x*unit,innerHeight/2-v.y*unit)
   }
   faces.push({z,path,color:m.material.color.getStyle()})
  }
 }
 faces.sort((a,b)=>a.z-b.z).forEach(f=>{ctx.fillStyle=f.color;ctx.fill(f.path)})
}

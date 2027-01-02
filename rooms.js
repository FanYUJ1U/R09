// Three billboard designs printed locally. No external image requests.
const titles=['WORKS','PROFILE','SKILLS','LAB','CONTACT','CITY'];
const cases=[
 ['VIATOR','浮世行记','把一本设计札记摊进浏览器。拖动显影标尺，看线稿如何长成插画。','#153ab6','#fffdf4','viator','EDITORIAL / 互动图册'],
 ['P6R','形随动生','用塔罗牌翻看设计技能，在唱片与动态字体之间切换观看视角。','#08162d','#b9edff','P6R','MOTION / 动态档案'],
 ['R09','第九号叛逆者','一座红黑城市，一台可以拨动唱针的黑胶唱机。到实验室调出自己的版本。','#111018','#ff1939','','WEBGL / 交互实验']
];
let project=0,page=-1,travel=0,position=0,goal=0,swipe=null,lastWheel=0,skill=0;
const gallery=new T.Scene(),lens=new T.PerspectiveCamera(37,1,.1,80),boards=[];
lens.position.z=7;
function poster(i){
 const {c,ctx:g,map}=paint(1024),[name,,,fg,bg]=cases[i];
 g.fillStyle=bg;g.fillRect(-500,-500,1000,1000);
 g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(-467,-475,934,950);
 ink(g,'FANYUJIU   /   SELECTED PROJECTS                                    NO. 0'+(i+1),26,0,-419,fg);
 g.save();g.translate(0,-106);
 if(i===0){
  circle(g,254,fg);circle(g,277,fg,2);
  for(let j=0;j<22;j++){
   g.save();g.rotate(-.56+j*.059);g.beginPath();g.moveTo(-186,118);
   g.quadraticCurveTo(105,220,286,-224);g.quadraticCurveTo(90,36,-186,118);g.fillStyle=bg;g.fill();g.lineWidth=3;g.stroke();g.restore()
  }
  star(g,-133,-117,90,4,bg);star(g,201,147,48,4,bg)
 }else if(i===1){
  circle(g,277,fg);circle(g,254,bg,2);
  for(let n=-2;n<=2;n++){
   g.save();g.translate(0,220);g.rotate(n*.36);g.fillStyle='#184fea';g.fillRect(-129,-451,258,451);
   g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(-129,-451,258,451);
   g.strokeStyle=bg;g.lineWidth=2;g.strokeRect(-106,-428,212,405);g.translate(0,-230);
   for(let z=0;z<8;z++){g.rotate(.39);g.beginPath();g.ellipse(0,0,91,65,0,0,tau);g.stroke()}
   star(g,0,0,60,4,'#eaff18');g.restore()
  }
 }else{
  star(g,0,0,336,13,w);circle(g,252,fg);for(let j=120;j<250;j+=8)circle(g,j,'#534651',2);
  circle(g,110,bg);star(g,0,0,99,5,w);ink(g,'09',83,0,35,fg)
 }
 g.restore();ink(g,name,172,0,364,fg);ink(g,'★       DIGITAL PORTFOLIO      /      VOL.  0'+(i+1)+'       ★',29,0,436,fg);
 map.needsUpdate=true;return map
}
function printPosters(){
 cases.forEach((_,i)=>{
  const map=poster(i);
  if(boards[i]){const mat=boards[i].material[4];mat.map.dispose();mat.map=map;return}
  const edge=basic(k);
  boards.push(mesh(gallery,new T.BoxGeometry(3.05,3.05,.1),[edge,edge,edge,edge,new T.MeshBasicMaterial({map}),edge],0,0,0))
 })
}
printPosters();document.fonts.ready.then(printPosters);
// Draw the auditorium once per viewport. The three moving screens stay raycastable.
let hallSize='';
function auditorium(width,height,span){
 const key=width+'x'+height;
 if(hallSize===key)return;
 hallSize=key;
 const c=document.createElement('canvas'),g=c.getContext('2d');
 const ratio=Math.min(devicePixelRatio,1.6,2400/Math.max(width,height));
 c.width=Math.round(width*ratio);c.height=Math.round(height*ratio);
 g.scale(c.width/width,c.height/height);
 g.fillStyle='#100c18';g.fillRect(0,0,width,height);
 g.translate(width*(mobile?.5:.66),height*(mobile?.302:.475));
 g.scale(span,span);
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const path=(color,...p)=>{
  g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.fillStyle=color;g.fill()
 };
 const glow=g.createRadialGradient(0,.1,0,0,0,1.7);
 glow.addColorStop(0,'#dd254a');glow.addColorStop(.63,'#48102b');glow.addColorStop(1,'#150e20');
 rect(-5,-5,10,5.46,glow);
 for(let i=-50;i<50;i++){
  const x=i*.112;
  path('#08081770',x,-3,x+.065,-3,x+.043,.46,x,.46);
  rect(x,-3,.004,3.46,'#ff285331');
 }
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);
  path('#ffd6b32a',.53,-.98,.57,-.98,-.34,.59,-.99,.59);
  path('#ffe8cd16',.54,-.98,.57,-.98,-.2,.59,-.41,.59);
  for(let i=0;i<7;i++)rect(1.02+i*.045,-.38,.011,.73,'#ff3357');
  g.restore()
 }
 rect(-5,.435,10,.014,'#ff284b');
 rect(-5,.451,10,.005,'#ffb79f');
 const floor=g.createLinearGradient(0,.46,0,1);
 floor.addColorStop(0,'#7d1439');floor.addColorStop(.5,'#261026');floor.addColorStop(1,'#090919');
 rect(-5,.46,10,4,floor);
 for(let i=-25;i<=25;i++)path('#ff507d63',i*.14,.46,i*.14+.006,.46,i*.55+.011,1.35,i*.55,1.35);
 for(let y=.48;y<1.4;y+=(y-.42)*.56)rect(-5,y,10,.004,'#ff507d73');
 for(let row=0;row<3;row++){
  const pitch=.205+row*.053;
  for(let i=-18;i<=18;i++){
   const x=(i+row%2*.5)*pitch,y=.7+row*.121-Math.min(.085,x*x*.044);
   g.beginPath();g.roundRect(x-pitch*.47,y,pitch*.94,.45,.048);
   g.fillStyle=['#50152d','#2d1025','#0c0b16'][row];g.fill();
   g.strokeStyle='#0a0914';g.lineWidth=.012;g.stroke();
   rect(x-pitch*.28,y+.009,pitch*.56,.006,'#ff42679e')
  }
 }
 gallery.background?.dispose();
 gallery.background=new T.CanvasTexture(c);
 gallery.background.colorSpace=T.SRGBColorSpace;
}
function displayPosters(t,dt){
 const width=innerWidth,height=innerHeight;
 const span=Math.min(width*(mobile?.535:.292),height*(mobile?.30:.485));
 auditorium(width,height,span);
 lens.aspect=width/height;lens.fov=2*Math.atan(height*3.05/(14*span))*180/Math.PI;
 lens.setViewOffset(width,height,(mobile?0:-.16)*width,(mobile?.198:.025)*height,width,height);
 position+=(goal-position)*(reduce||swipe?1:1-Math.exp(-dt/134));
 boards.forEach((b,i)=>{
  const a=(i-position)*tau/3,depth=1-Math.cos(a);
  const side=Math.sin(a),focus=Math.max(0,1-depth);
  const enter=1-travel;
  b.position.set(3.26*side,depth*.045-enter*1.25,-depth*1.32-enter*2.5);
  b.rotation.set(-.025+(reduce?0:y*.065),-side*.76+(reduce?0:x*.14),-.025*focus+side*.035);
  b.material[4].color.setScalar(.29+.71*focus);
  if(!b.children.length){
   const frame=mesh(b,new T.BoxGeometry(3.14,3.14,.08),basic('#ff3858'),0,0,-.04);
   mesh(frame,new T.BoxGeometry(3.21,3.21,.11),basic(k),0,0,-.10)
  }
  b.children[0].material.color.set(focus>.65?'#fff1cd':'#ff3858');
 });
 renderer.render(gallery,lens)
}
const skills=[
 ['01','VISUAL','品牌与电商','从第一屏的购买理由，到详情页里每一处尺寸标注，我用统一的栅格、产品角度和字体把信息排出先后。','Photoshop / Figma'],
 ['02','IMAGE','影像与生成','先用多角度底图锁定产品结构，再测试镜头运动。逐帧检查包装文字、反光和材质，定位需要重做的镜头。','Veo / Seedance'],
 ['03','CODE','交互原型','把平面稿拆成镜头、物件和动作，再逐一试出拖动的阻力、翻面的速度和停下来的手感。','Codex / Antigravity'],
 ['04','SPACE','空间陈列','从节日活动的主视觉出发，拆出背景板、互动装置与手举牌，再用人物尺度校验画面和动线。','KT Board / Display']
];
const mount=$('#inner'),closeBtn=$('#close');
const go=i=>{location.hash=i<0?'home':titles[i].toLowerCase()};
const tag=n=>'<div class="eyebrow">★　R09　/　0'+(n+1)+'　—　'+titles[n]+'</div>';
// Replace the current entry so flipping posters never fills browser history.
function rememberWork(){
 const hash='#works/'+cases[project][0].toLowerCase();
 if(location.hash!==hash)history.replaceState({...history.state,fromLine:closeBtn.dataset.dest==='5'},'',hash);
 document.title=cases[project][0]+' — WORKS / 凡羽九'
}
function info(){
 rememberWork();
 const [name,cn,desc,,,url,type]=cases[project];
 $('#info').innerHTML='<div class="eyebrow">0'+(project+1)+'　/　03　 •　'+type+'</div><h2>'+name+'</h2><h3>'+cn+'</h3><p>'+desc+'</p>'+(url?'<a class="action" href="https://fanyuj1u.github.io/'+url+'/" target="_blank" rel="noopener">打开网站 ↗</a>':'<button class="action" data-go="3">进入实验室 ↗</button>');
 $('#marquee b').textContent='0'+(project+1);
 $('#poster').setAttribute('aria-label','打开 '+name);
 if(!renderer)$('#poster').style.backgroundImage='url('+boards[project].material[4].map.image.toDataURL()+')';
 mount.querySelectorAll('[data-track]').forEach((button,i)=>button.setAttribute('aria-pressed',i===project));
 if(!reduce)$('#info').animate([{opacity:0,transform:'translateX(var(--arrival,-28px))'},{}],{duration:370,easing:'ease-out'})
}
function turn(d){
 if(swipe){goal=swipe.start;swipe=null}
 mount.style.setProperty('--arrival',d>0?'28px':'-28px');
 goal=Math.round(goal)+d;project=(goal%3+3)%3;hit(430);info()
}
function works(){
 mount.innerHTML='<div class="work-copy"><div id="info" aria-live="polite"></div><div class="arrows"><button id="back" aria-label="上个作品">←</button><button id="forward" aria-label="下个作品">→</button><button class="toCity" data-go="5">夜行线 ↗</button></div></div><button id="poster"></button>';
 const sign=document.createElement('div');
 sign.id='marquee';sign.setAttribute('aria-hidden','true');
 sign.innerHTML='B1　★　地下放映厅　 /　 REEL <b></b>';
 mount.append(sign);
 const tracks=document.createElement('div');
 tracks.id='tracks';tracks.setAttribute('role','group');tracks.setAttribute('aria-label','选择作品');
 cases.forEach(([name],i)=>{
  const b=document.createElement('button');b.dataset.track=i;b.textContent=name;
  b.onclick=()=>{if(project!==i)turn((i-project+3)%3===1?1:-1)};
  tracks.append(b)
 });
 mount.append(tracks);
 info();$('#back').onclick=()=>turn(-1);$('#forward').onclick=()=>turn(1);
 const posterBtn=$('#poster');
 posterBtn.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  posterBtn.setPointerCapture(e.pointerId);swipe={x:e.clientX,id:e.pointerId,start:goal}
 };
 posterBtn.onpointermove=e=>{
  if(swipe?.id===e.pointerId)goal=swipe.start+Math.min(1,Math.max(-1,(swipe.x-e.clientX)/Math.min(340,innerWidth*.58)))
 };
 posterBtn.onpointerup=e=>{
  if(swipe?.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x;goal=swipe.start;swipe=null;
  if(Math.abs(dx)>25)turn(-Math.sign(dx));
  else if(Math.abs(dx)<7){
   if(!renderer){$('#info .action').click();return}
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),lens);
   const picked=ray.intersectObjects(boards,false)[0];
   if(!picked)return;
   const idx=boards.indexOf(picked.object);
   if(idx===project)$('#info .action').click();else turn((idx-project+3)%3===1?1:-1)
  }
 };
 posterBtn.onclick=e=>{if(e.detail===0)$('#info .action').click()};
 posterBtn.onpointercancel=()=>{if(swipe)goal=swipe.start;swipe=null};
}
function profile(){
 mount.innerHTML='<div class="bio">'+tag(1)+'<h2>'+(alt?'FANYUJIU':'李昊哲')+'</h2><h3>'+(alt?'凡羽九　/　交互实验者':'凡羽九　/　视觉设计师')+'</h3><p>'+(alt?'我喜欢让画面回应人的动作。在《浮世行记》，音乐的第 34 秒带来夜色。在 R09，指尖能让黑胶倒转。':'数字媒体艺术专业。我的设计从屏幕走到现场，做过品牌规范、电商详情页，也做能让人走进去、玩起来的节日陈列。')+'</p><button id="flip" class="action">翻到 SIDE '+(alt?'A':'B')+' ↻</button></div><button id="idcard"></button>';
 const card=$('#idcard'),flip=$('#flip');
 function printPass(){
  const face=alt?'B':'A';
  card.setAttribute('aria-label','当前为 SIDE '+face+'，'+flip.textContent);
  card.innerHTML=`<span class="passTop">R09　/　NIGHT LINE <i>★</i></span>
   <span class="passArt current">${alt?'<span class="pressDisc"><em>09</em></span>':kitty}</span>
   <b>SIDE ${face}</b><span class="passName">FANYUJIU</span>
   <span class="passFoot"><span class="barcode"></span> 09</span>`;
 }
 printPass();
 function reverse(){
  const old=card.querySelector('.passArt.current');old.classList.remove('current');
  side();profile();
  const next=$('#idcard');
  if(!reduce){
   const art=next.querySelector('.passArt');
   art.before(old);
   const anim=old.animate([{transform:'perspective(720px) rotateY(0)'},{transform:'perspective(720px) rotateY(90deg)'}],{duration:205,easing:'ease-in',fill:'both'});
   anim.onfinish=()=>old.remove();
   art.animate([{transform:'perspective(720px) rotateY(-90deg)'},{transform:'perspective(720px) rotateY(0)'}],{delay:205,duration:360,easing:'ease-out',fill:'backwards'});
   next.animate([{rotate:'0deg'},{rotate:'-8deg',scale:'.95',offset:.36},{rotate:'0deg'}],{duration:565});
  }
  $(this===card?'#idcard':'#flip').focus({preventScroll:true})
 }
 card.onclick=flip.onclick=reverse
}
function skillset(){
 mount.innerHTML='<div class="cap">'+tag(2)+'<h2>SKILLS</h2><div id="detail"></div></div><div id="stack">'+skills.map(([id,title,name],n)=>'<button data-s="'+n+'"><i>'+id+'</i>'+title+'<small>'+name+'</small></button>').join('')+'</div>';
 function select(n){
  skill=n;const a=skills[n];$('#detail').innerHTML='<h3>'+a[2]+'</h3><p>'+a[3]+'</p><b>'+a[4]+'</b>';
  document.querySelectorAll('[data-s]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  if(!reduce)$('#detail').animate([{opacity:0,transform:'translateY(16px)'},{}],{duration:310})
 }
 document.querySelectorAll('[data-s]').forEach((b,n)=>b.onclick=()=>{hit(260+n*105);select(n)});select(skill)
}
function lab(){
 mount.innerHTML='<div class="lab">'+tag(3)+'<h2>VINYL LAB</h2><div class="albums">'+models.map((m,j)=>'<button data-model="'+j+'">'+m+'</button>').join('')+'</div><label>唱针转速 <output id="speed"></output><input type="range" min="12" max="78" id="rpm"></label><label>唱盘倾角<input type="range" min="-45" max="45" id="tilt"></label><div><button class="action" id="reverse"></button> <button class="action" id="run"></button> <button class="action" id="reset">复位</button></div><p>拖唱针调速，转唱片搓碟。这里只控制视觉和操作音效。</p></div>';
 document.querySelectorAll('[data-model]').forEach((b,n)=>b.onclick=()=>change(n-model));
 $('#rpm').oninput=e=>setRPM(+e.target.value);$('#tilt').value=Math.round(yaw*180/Math.PI);$('#tilt').oninput=e=>yaw=e.target.value*Math.PI/180;
 $('#run').onclick=toggle;$('#reverse').onclick=side;
 $('#reset').onclick=()=>{if(alt)side();setRPM(33);yaw=-.29;$('#tilt').value=-17;change(-model);running=!reduce;readSpeed();label()};
 readSpeed()
}
function syncLab(){
 if(page!==3||!$('#rpm'))return;
 $('#speed').value=(rpm/33).toFixed(2)+'×';$('#rpm').value=rpm;$('#run').textContent=running?'暂停':'旋转';$('#reverse').textContent='SIDE '+(alt?'A':'B')+' ↻';
 document.querySelectorAll('[data-model]').forEach((b,j)=>b.setAttribute('aria-pressed',j===model))
}
function contact(){
 mount.innerHTML='<div class="ticket">'+tag(4)+'<h2>LET’S TALK</h2><a class="email" href="mailto:lifanyujiu@gmail.com">lifanyujiu@gmail.com</a><p><span>品牌设计</span><span>电商视觉</span><span>交互合作</span></p><button class="action" id="copy">复制邮箱</button>　<a class="action" href="https://github.com/FanYUJ1U" target="_blank" rel="noopener">GITHUB ↗</a><div class="stub">ADMIT ONE　★　09</div></div>';
 $('#copy').onclick=async e=>{
  const b=e.currentTarget;try{await navigator.clipboard.writeText($('.email').textContent);b.textContent='已复制 ✓'}catch{const r=document.createRange();r.selectNodeContents($('.email'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);b.textContent='已选中，请复制'}
 }
}
function route(){
 const [section,slug]=location.hash.slice(1).toUpperCase().split('/');
 const i=titles.indexOf(section);
 if(i===0&&slug){
  const selected=cases.findIndex(([name])=>name===slug);
  project=selected<0?0:selected;
  if(page===0){goal=position=project;swipe=null;info();return}
 }
 if(express.open)express.close();
 if(page===i)return;
 const previous=page;line.pan=null;line.hover=0;
 const fromLine=i===0&&(previous===5||history.state?.fromLine===true);
 closeBtn.textContent=fromLine?'←　返回夜行线':'←　返回首页';
 closeBtn.dataset.dest=fromLine?'5':'-1';release();velocity=0;orbit=0;swipe=null;goal=project;position=project;
 if(zoom)inspect();
 x=y=0;page=i;
 document.body.dataset.room=titles[i]||'HOME';
 document.title=(titles[i]||'REBEL NINE')+' — R09 / 凡羽九';
 document.querySelectorAll('[data-page]').forEach(b=>{
  if(+b.dataset.page===i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 });
 dlg.hidden=closeBtn.hidden=i<0;
 mount.replaceChildren();dlg.scrollTop=0;
 if(i>=0)[works,profile,skillset,lab,contact,nightLine][i]();
 if(!renderer&&i===5)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
 if(i===0&&renderer){lens.updateProjectionMatrix();gallery.updateMatrixWorld()}
 readSpeed();hit(i<0?180:530);
 if(!reduce){
  pageShow(i);
  if(i<0)$('main').animate([{opacity:0,translate:'-20% 8%'},{}],{duration:610,easing:'ease-out'})
 }
 if(previous!==-1||i!==-1)(i<0?$('#logo'):closeBtn).focus({preventScroll:true})
}
$('#logo').onclick=()=>{if(page>=0)go(-1);else{if(zoom)inspect();orbit=velocity=0;yaw=-.29;if(alt)side();change(-model)}};
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(+b.dataset.page));
mount.onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)};
closeBtn.onclick=()=>go(+closeBtn.dataset.dest);
onhashchange=route;
onkeydown=e=>{
 if(express.open||document.querySelector("#souvenir[open]"))return;
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.key==='Escape'){if(page>=0)closeBtn.click();else if(zoom)inspect();return}
 if(e.target.matches('input'))return;
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(d){if(page===5)ride(d);else if(page===0)turn(d);else if(page===2)document.querySelectorAll('[data-s]')[(skill+d+4)%4].click();else if(page<0||page===3)change(d)}
};
window.addEventListener('wheel',e=>{
 if(express.open||document.querySelector("#souvenir[open]"))return;
 if(e.ctrlKey||e.metaKey||!e.deltaY)return;
 if(page===5&&!line.pan){
  e.preventDefault();if(performance.now()-line.last>530){ride(Math.sign(e.deltaY));line.last=performance.now()}
 }else if(page===0&&e.target.closest('#poster')&&!swipe){
  e.preventDefault();if(performance.now()-lastWheel>480){turn(Math.sign(e.deltaY));lastWheel=performance.now()}
 }else if(e.target===canvas&&overDisc(e)){
  e.preventDefault();setRPM(rpm-Math.sign(e.deltaY)*2);
  meter.hidden=false;clearTimeout(wheelTimer);wheelTimer=setTimeout(readSpeed,900)
 }
},{passive:false});
let wheelTimer;
meter.hidden=true;route();requestAnimationFrame(tick);

function drawFlatHall(){
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 const span=Math.min(innerWidth*(mobile?.535:.292),innerHeight*(mobile?.30:.485));
 auditorium(innerWidth,innerHeight,span);
 canvas.getContext('2d').drawImage(gallery.background.image,0,0,canvas.width,canvas.height)
}

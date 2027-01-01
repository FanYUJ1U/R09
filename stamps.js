// A pocket railway pass. Collecting is optional and never blocks navigation.
const pass={mask:0,reading:0},projected=new T.Vector3();
try{pass.mask=Number(localStorage.getItem('r09-night-pass'))&7}catch{}
const actions=['放飞纸飞机','翻开星牌','拨动黑胶'];
function setupPass(){
 mount.insertAdjacentHTML('beforeend','<div id="collect"><button id="playSky"></button><button id="punch"></button></div><div id="pow" role="status"></div><dialog id="souvenir" aria-label="夜行线纪念车票"></dialog>');
 $('#playSky').onclick=playTrick;
 $('#punch').onclick=()=>{
  if(pass.mask===7)return openPass();
  const n=[0,1,2].find(i=>!(pass.mask&(1<<i)));
  if(n===stationIndex(line.to))playTrick();else ride((n-stationIndex(line.to)+4)%3-1)
 }
}
function updatePass(){
 const n=stationIndex(line.to);
 $('#playSky').textContent=actions[n]+' ↗';
 const btn=$('#punch');
 btn.innerHTML=actions.map((s,i)=>'<i class="'+(pass.mask&(1<<i)?'inked':'')+'">'+(pass.mask&(1<<i)?'★':i+1)+'</i>').join('')+'<b>'+(pass.mask===7?'领取车票':'集章换票')+'</b>';
 btn.querySelector('b').dataset.count=pass.mask===7?'★':actions.filter((_,i)=>pass.mask&(1<<i)).length+'/3';
 btn.setAttribute('aria-label',pass.mask===7?'领取纪念车票':'前往未集章站点，集齐三枚兑换纪念车票')
}
function pickSky(e){
 if(!renderer||Math.abs(line.at-line.to)>.16)return null;
 let best=Infinity,chosen=null;
 for(const {obj,i} of line.props){
  if(!obj.visible||i!==stationIndex(line.to))continue;
  projected.copy(obj.position).project(rideCam);
  const dist=Math.hypot((projected.x+1)*innerWidth/2-e.clientX,(1-projected.y)*innerHeight/2-e.clientY);
  if(dist<best&&dist<Math.max(23,obj.scale.x*innerHeight*.064)){best=dist;chosen=obj}
 }
 return chosen
}
function clearTrick(){
 line.trick=-1;line.hot=line.picked=null;clearTimeout(pass.timer);
 const el=$('#pow');if(el)el.replaceChildren();$('.cutIn')?.remove()
}
function playTrick(){
 clearTrick();
 const i=stationIndex(line.to),before=pass.mask;
 pass.mask|=1<<i;
 try{localStorage.setItem('r09-night-pass',String(pass.mask))}catch{}
 updatePass();hit([630,870,160][i]);
 line.started=line.clock*.001;line.trick=reduce?-1:i;
 const readings=['星星 · 试试那个没把握的点子','月亮 · 今晚，绕一段远路','太阳 · 把草稿晒出来','愚者 · 先迈出第一步'];
 const label=['纸飞机起飞','', '黑胶回旋'][i]||readings[pass.reading++%readings.length];
 const tag=['WHOOSH!','ARCANA','SPIN!'][i];
 const box=$('#pow');
 box.innerHTML='<div class="trick t'+i+'"><em>'+tag+'</em><strong>'+label+'</strong></div>';
 if(!reduce){
  mount.insertAdjacentHTML('beforeend',conductor(i));
  const stamp=$('#punch i:nth-child('+(i+1)+')');
  stamp.animate([{transform:'scale(2.6) rotate(-32deg)'},{transform:'scale(.83)'},{transform:'none'}],{duration:420});
  if(before!==7&&pass.mask===7)$('#punch').animate([{translate:'0 0'},{translate:'0 -13px'},{translate:'0 0'}],{duration:480,iterations:2})
 }
 pass.timer=setTimeout(clearTrick,2300)
}
function perform(obj,i,j,center,t){
 const p=Math.max(0,Math.min(1,(t-j*.038)/1.65)),q=Math.sin(Math.PI*p)**2;
 if(!q)return;
 const a=p*Math.PI*2;
 if(i===0){
  obj.position.x+=Math.sin(a)*q*5;
  obj.position.y+=q*(1.35+Math.cos(a+j)*1.6);
  obj.position.z+=q*3.6;
  obj.rotation.z+=Math.sin(a)*1.15
 }else if(i===1){
  const angle=(j-(mobile?1.5:3.5))*(mobile?.53:.34);
  obj.position.x+=(center+Math.sin(angle)*3.25-obj.position.x)*q;
  obj.position.y+=(Math.cos(angle)*2.8-1.4-obj.position.y)*q;
  obj.position.z+=q*2.5;
  obj.rotation.y=obj.rotation.y*(1-q)+a;
  obj.rotation.z+=(-angle-obj.rotation.z)*q;
  obj.scale.multiplyScalar(1+q*1.65)
 }else{
  const angle=a+j*Math.PI/(mobile?2:4);
  obj.position.x+=(center+Math.cos(angle)*3-obj.position.x)*q;
  obj.position.y+=(Math.sin(angle)*2.4-obj.position.y)*q;
  obj.rotation.z+=a*2;
  obj.position.z+=q*2;obj.scale.multiplyScalar(1+q*.7)
 }
}
function ticketArt(){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="620" viewBox="0 0 1260 620">
 <defs>
 <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#140e19"/></pattern>
 <pattern id="bars" width="31" height="72" patternUnits="userSpaceOnUse"><path d="M0 0h8v72H0zM12 0h2v72h-2zM20 0h5v72h-5z"/></pattern>
 <path id="star" d="M0-45L10-12 47-11 18 9 29 43 0 21-31 43-18 8-45-11-11-12Z"/>
 <clipPath id="edge"><path d="M12 12H1248V267a43 43 0 0 0 0 86V608H12V353a43 43 0 0 0 0-86Z"/></clipPath>
 </defs>
 <g clip-path="url(#edge)" fill="#100c19" font-family="Arial, sans-serif" font-weight="900">
 <path fill="#fff3d7" d="M0 0H1260V620H0Z"/>
 <path fill="#ff203c" d="M0 0H994V620H0Z"/>
 <path fill="url(#dots)" d="M0 0H530L0 583Z"/>
 <circle cx="728" cy="326" r="267" fill="#fff3d7"/>
 <path d="M0 516L1000 411V620H0Z"/>
 <path d="M37 111L553 51 512 248 65 317 130 273 43 279Z"/>
 <g transform="translate(92 219) rotate(-7) skewX(-9)" fill="#fff3d7">
 <text font-size="133" letter-spacing="-8">NIGHT</text>
 <text y="120" font-size="139" letter-spacing="-7" stroke="#100c19" stroke-width="17" paint-order="stroke">LINE</text>
 </g>
 <g transform="translate(726 297) rotate(8)">
 <path d="M-184 250Q-163 152-92 123C-160 95-199 44-170-72L-175-214-57-161Q-5-173 65-158L176-222 162-69Q208 70 96 119Q172 153 213 260Z"/>
 <path d="M-157-182L-104-147-146-124ZM149-184L105-142 139-121Z" fill="#ff203c"/>
 <path fill="#fff3d7" d="M-153-43Q-47-55-20 17Q-107 57-153-43M150-43Q32-45 21 17Q101 56 150-43"/>
 <ellipse cx="-75" cy="-9" rx="13" ry="31"/><ellipse cx="70" cy="-9" rx="13" ry="31"/>
 <path fill="#ff203c" d="M-14 37H14L0 51Z M-126 119L93 114 37 206-21 147-50 201Z"/>
 <path stroke="#fff3d7" stroke-width="6" fill="none" d="M-32 58Q-19 78 0 54Q18 75 36 56"/>
 <path stroke="#100c19" stroke-width="8" d="M-140 37l-87-6m96 26-85 27M130 34l92-11m-93 31 83 22"/>
 <g transform="rotate(-13)"><path d="M-155-153L-188-203-12-258 177-209 142-142 -114-98Z" stroke="#fff3d7" stroke-width="7"/>
 <path d="M-141-147L144-166Q-26-61-141-147" fill="#ff203c"/><use href="#star" transform="translate(-6 -199) scale(.68)" fill="#ffe289"/></g>
 </g>
 <use href="#star" transform="translate(462 349) rotate(16)" fill="#ffe289" stroke="#100c19" stroke-width="6"/>
 <g transform="translate(94 435) rotate(-6)"><rect y="-48" width="376" height="68" fill="#fff3d7"/><text y="0" x="18" font-size="35" letter-spacing="4">夜行线 · 全站通票</text></g>
 <text x="70" y="565" fill="#fff3d7" font-size="29" letter-spacing="4">VIATOR　★　P6R　★　R09</text>
 <path d="M994 0V620" stroke="#100c19" stroke-width="6" stroke-dasharray="13 10"/>
 <g text-anchor="middle"><text x="1117" y="86" font-size="24" letter-spacing="3">FANYUJIU</text>
 <text x="1117" y="217" font-size="123" letter-spacing="-8">09</text>
 <circle cx="1117" cy="316" r="68" fill="none" stroke="#ff203c" stroke-width="7"/><use href="#star" transform="translate(1117 313) rotate(13)" fill="#ff203c"/>
 <text x="1117" y="438" font-size="27">03 / 03</text>
 <path d="M1030 460H1207V531H1030Z" fill="url(#bars)"/><text x="1117" y="569" font-family="monospace" font-size="22">R09-0003</text></g>
 </g></svg>`
}
function openPass(){
 const dlg=$('#souvenir'),art=ticketArt();
 dlg.innerHTML=art+'<div><a download="R09-Night-Pass.svg">保存车票 ↓</a><button autofocus>返回街景 ×</button></div>';
 dlg.setAttribute('aria-label','夜行线全站通票，黑猫列车长');
 dlg.querySelector('a').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 dlg.showModal();
 if(!reduce)dlg.querySelector('svg').animate([{transform:'translateY(60%) rotate(-18deg) scale(.45)',opacity:0},{transform:'rotate(3deg) scale(1.05)',offset:.76},{transform:'none'}],{duration:540,easing:'ease-out'})
}
// A hand-inked reaction panel for the conductor from the souvenir ticket.
function conductor(i){
 return `<svg class="cutIn" viewBox="0 0 860 300" aria-hidden="true">
 <defs><clipPath id="inkCut"><path d="M0 50L785 8 695 61 856 36 620 237 0 290Z"/></clipPath>
 <pattern id="dryInk" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.4" fill="#0c0910"/></pattern></defs>
 <g clip-path="url(#inkCut)">
 <path fill="#fff8e5" d="M0 0H860V300H0Z"/>
 <path fill="#0c0910" d="M0 65L752 17 660 75 818 51 601 225 0 274Z"/>
 <path fill="#f00931" d="M0 80L664 18 512 115 760 74 574 205 0 251Z"/>
 <path fill="url(#dryInk)" d="M0 87L450 47 440 182 0 244Z"/>
 <path fill="#0c0910" d="M94-85L250 8 452-12 634-116 556 154 613 137 524 207 606 197 411 340 144 307 42 191 144 207 76 134 139 154Z"/>
 <path fill="#fff8e5" d="M102 100Q228 86 312 175Q171 206 102 100M552 56Q416 64 366 154Q504 174 552 56"/>
 <g fill="#0c0910" class="glance"><path d="M232 95Q279 158 234 186Q194 156 232 95M459 57Q509 114 464 165Q423 129 459 57"/></g>
 <path fill="#ff1735" d="M314 199L372 194 348 224Z M105 37L575-12 546 13 156 65Z"/>
 <path fill="#fff8e5" d="M74 83L322 21 604 4 570 16 361 39Z M14 183L239 212 11 201ZM10 249L263 223 0 271ZM445 197L703 113 690 143ZM459 216L653 187 644 203Z"/>
 <path fill="#0c0910" d="M105 71L520 12 411 50 279 77 152 88Z"/>
 <path fill="#fff8e5" d="M-4 102L111 114 0 116ZM0 128L158 149 0 136ZM573 100L779 52 692 81Z"/>
 </g>
 <g transform="translate(649 194) rotate(8)"><path fill="#fc1239" stroke="#0c0910" stroke-width="10" d="M-23-49L17-27 91-82 58-20 157-14 76 14 109 63 29 36-28 85-8 31-92 44-31-7-78-41-17-22Z"/>
 <text fill="#fff8e5" stroke="#0c0910" stroke-width="9" paint-order="stroke" font-family="Anton,sans-serif" font-size="85" font-style="italic" text-anchor="middle" x="22" y="34">${['!!','?!','★'][i]}</text></g></svg>`
}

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
 line.started=line.clock*.001+.28;line.trick=reduce?-1:i;
 const readings=['星星 · 试试那个没把握的点子','月亮 · 今晚，绕一段远路','太阳 · 把草稿晒出来','愚者 · 先迈出第一步'];
 const label=['纸飞机起飞','', '黑胶回旋'][i]||readings[pass.reading++%readings.length];
 const tag=['WHOOSH!','ARCANA','SPIN!'][i];
 const box=$('#pow');
 box.innerHTML='<div class="trick t'+i+'"><em>'+tag+'</em><strong>'+label+'</strong></div>';
 if(!reduce){
  if(before!==7&&pass.mask===7)cameo(true);
  mount.insertAdjacentHTML('beforeend',conductor(i));
  const stamp=$('#punch i:nth-child('+(i+1)+')');
  stamp.animate([{transform:'scale(2.6) rotate(-32deg)'},{transform:'scale(.83)'},{transform:'none'}],{duration:420});
  if(before!==7&&pass.mask===7)$('#punch').animate([{translate:'0 0'},{translate:'0 -13px'},{translate:'0 0'}],{duration:480,iterations:2})
 }
 pass.timer=setTimeout(clearTrick,2600)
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
// A single eye follows the object. All ink stays inside the torn paper.
function conductor(i){
 const glint=[
  '<path d="M-48-12L50-33 0 39-11 11-27 25-21 2Z"/><path d="M-21 2L50-33-11 11-27 25Z" fill="#e81034"/>',
  '<path d="M0-49Q6-8 44 0Q6 9 0 49Q-7 8-44 0Q-7-9 0-49Z"/>',
  '<circle r="32" fill="none" stroke="#fff" stroke-width="7"/><path d="M0-24L6-7 24-7 10 4 15 22 0 11-15 22-10 4-24-7-6-7Z"/>'
 ][i];
 return `<svg class="cutIn" viewBox="0 0 900 320" aria-hidden="true">
 <defs>
 <path id="rim" d="M-20 68L860 6 765 55 910 31 652 247 316 266 390 248-20 315Z"/>
 <clipPath id="inkCut"><use href="#rim"/></clipPath>
 <path id="lid" d="M128 93Q311 70 573 184Q305 272 128 93"/>
 <clipPath id="eyeCut"><use href="#lid"/></clipPath>
 <pattern id="dryInk" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(23)"><circle cx="3" cy="3" r="2.3" fill="#120914"/></pattern>
 </defs>
 <use href="#rim" fill="#100b13" stroke="#100b13" stroke-width="20"/>
 <g clip-path="url(#inkCut)">
 <path fill="#f20631" d="M0 0H900V320H0Z"/>
 <path fill="url(#dryInk)" d="M0 0H887L85 249 0 310Z"/>
 <path fill="#100b13" d="M-5 17L130 65 440-20 775-23 633 123 701 112 626 166 788 172 468 334 115 320 179 264 49 269 136 234 8 196 132 202 68 165 183 181 22 58Z"/>
 <path fill="#fff4dc" d="M62 46L523 54 313 68 217 64ZM0 258L228 214 112 245ZM47 297L266 233 164 274ZM575 100L793 42 667 88ZM25 125L161 139 10 138Z"/>
 <path fill="#ef1234" d="M180 34L589 44 436 66 537 78 310 59ZM138 157Q284 262 469 215Q273 280 138 157Z"/>
 <path d="M126 81Q330 54 581 173L506 117 590 139 454 54 342 72Z" fill="#100b13"/>
 <g class="blink">
 <use href="#lid" fill="#fff6de"/>
 <g clip-path="url(#eyeCut)">
 <g class="glance">
 <circle cx="367" cy="148" r="102" fill="${['#ffb627','#51e3ff','#ff2847'][i]}" stroke="#100b13" stroke-width="12"/>
 <circle cx="367" cy="148" r="86" fill="none" stroke="#100b13" stroke-width="10" stroke-dasharray="2 6"/>
 <path d="M365 32Q454 154 366 259Q308 155 365 32Z" fill="#100b13"/>
 <path d="M241 102L478 152 500 70 240 33Z" fill="#190f22" opacity=".4"/>
 <circle cx="335" cy="177" r="8" fill="white"/>
 </g></g></g>
 <path fill="#fff4dc" d="M556 81L683 51 579 88ZM48 68Q323 32 561 163Q316 45 48 68ZM571 233L784 136 737 173ZM0 178L142 186 0 190Z"/>
 <path fill="#ff143c" d="M568 204L656 186 622 225Z"/>
 <path fill="#fff4dc" d="M786 62L799 109 858 90 803 126 820 162 776 139 729 178 753 128 701 117 764 107Z"/>
 </g>
 <use href="#rim" fill="none" stroke="#fff4dc" stroke-width="6"/>
 <g transform="translate(435 161) rotate(8)" fill="#fff"><g class="spark">${glint}</g></g>
 </svg>`
}

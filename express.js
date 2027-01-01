// No. 09, the night-line conductor
const kitty=`<svg viewBox="0 0 640 680" aria-hidden="true" fill="#100d15">
 <path d="M174 456Q-38 474 61 251Q121 190 121 257Q59 395 174 375" stroke="#fff6df" stroke-width="15"/>
 <path d="M202 386Q113 423 82 656L581 691 518 450 412 387Z" stroke="#fff6df" stroke-width="13"/>
 <path d="M181 380L265 573 328 482 440 582 467 377" fill="#fff6df"/>
 <path d="M210 402L64 450 9 574 166 517 147 563 316 449 396 428Z" fill="#f90938" stroke="#100d15" stroke-width="9"/>
 <path d="M216 414L323 527 440 408 327 446Z" fill="#f90938"/>
 <g class="face">
 <path d="M120 265L91 82 244 166Q319 141 405 168L558 73 526 263 574 238 529 308 581 299Q497 434 320 440Q133 438 52 318L107 322 58 256Z" stroke="#fff6df" stroke-width="14" stroke-linejoin="round"/>
 <path d="M119 126L201 171 140 222ZM532 117L456 179 505 208Z" fill="#fb0736"/>
 <g class="eyes" fill="#fff6df"><path d="M121 252Q238 230 304 330Q179 352 121 252M512 241Q389 237 345 325Q452 342 512 241"/>
 <g class="gaze" fill="#100d15"><path d="M220 242Q267 303 221 345Q181 301 220 242M414 233Q462 291 415 340Q377 293 414 233"/>
 <path fill="#ffcf57" d="M213 276L217 287 233 290 218 294 214 307 209 295 199 290 209 287ZM411 269L416 281 428 284 416 288 412 301 406 289 395 284 406 280Z"/></g></g>
 <path d="M297 344L350 342 325 364Z" fill="#ff153b"/>
 <path d="M280 370Q307 396 325 364Q345 389 370 364M135 351L18 336M145 368L42 396M490 345L601 316M498 359L628 375" fill="none" stroke="#fff6df" stroke-width="9"/>
 <ellipse class="yawn" cx="325" cy="386" rx="21" ry="24" fill="#f70b34"/>
 <g class="cap" stroke="#fff6df" stroke-width="9">
 <path d="M150 184L87 91 305 16 535 78 473 166 231 222Z"/>
 <path d="M151 160L495 124 469 171 166 211Z" fill="#ef0032" stroke="#100d15"/>
 <path d="M150 193L484 153Q419 246 142 221Z"/>
 <path fill="#ffcf57" stroke="#100d15" d="M294 45L313 83 361 81 327 113 340 155 295 135 256 161 262 119 226 95 273 88Z"/>
 <path d="M192 212L433 174 375 196Z" fill="#fff6df" stroke="none"/></g></g>
 <g class="paw" stroke="#fff6df" stroke-width="11">
 <path d="M367 663Q328 565 421 495Q374 448 398 413Q418 385 450 409Q432 326 485 320Q523 312 524 352Q580 305 596 378Q650 370 627 437Q628 545 533 566L538 675Z"/>
 <path fill="#fb163d" stroke="none" d="M459 474Q479 380 546 430Q610 499 559 495L510 490Q441 532 459 474"/>
 <g fill="#fff6df" stroke="none"><ellipse cx="485" cy="376" rx="17" ry="25"/><ellipse cx="556" cy="379" rx="17" ry="26"/><ellipse cx="601" cy="415" rx="13" ry="19"/><ellipse cx="435" cy="436" rx="12" ry="17"/></g></g>
 </svg>`;
const express=document.createElement('dialog');
express.id='express';express.setAttribute('aria-label','玖号导览');
const routes=[['HOME','主舞台'],['WORKS','作品展厅'],['PROFILE','个人档案'],['SKILLS','能力矩阵'],['LAB','互动实验室'],['CONTACT','联系我'],['CITY','夜行线']];
const signs=[
 '<circle cx="200" cy="200" r="171"/><circle cx="200" cy="200" r="138"/><circle cx="200" cy="200" r="62"/><circle cx="200" cy="200" r="16"/>',
 '<path d="M60 91H345V320H60ZM60 243L128 170L188 230L233 191L345 292"/><circle cx="254" cy="145" r="21"/>',
 '<rect x="25" y="74" width="350" height="248" rx="14"/><circle cx="129" cy="175" r="41"/><path d="M61 270Q128 163 193 270M215 143H318M215 192H318M215 245H284"/>',
 '<path d="M200 30L238 148L366 151L265 227L306 358L200 277L94 358L135 227L34 151L162 148Z"/>',
 '<path d="M135 38H265M163 38V167L55 338H345L237 167V38M111 248H288"/><circle cx="213" cy="212" r="8"/>',
 '<path d="M30 95H370V308H30ZM30 95L200 233L370 95M30 308L158 202M370 308L242 202"/>',
 '<rect x="84" y="40" width="232" height="247" rx="39"/><path d="M84 175H316M200 40V175M144 287L74 369M256 287L326 369M116 335H285"/><circle cx="142" cy="230" r="12"/><circle cx="258" cy="230" r="12"/>'
];
express.innerHTML=`<div class="shred"></div><div class="posterMark" aria-hidden="true"></div>
 <button id="dismiss" aria-label="关闭菜单">CLOSE　×</button>
 <div id="destinations">${routes.map(([name,cn],j)=>`<button style="--j:${j}" data-route="${j-1}"><sup>0${j}</sup>${name}<small>${cn}</small></button>`).join('')}</div>
 <button id="nine" aria-label="摸摸列车长玖号">${kitty}<b>NO.09　/　玖号</b></button>
 <div id="speech" aria-live="polite">下一站，去哪？</div>`;
document.body.append(express);
const conductorBtn=$('#nine'),bubble=$('#speech'),choices=Array.from(express.querySelectorAll('[data-route]'));
let snooze,calm,taps=0;
function wake(){
 clearTimeout(snooze);
 if(conductorBtn.classList.contains('sleep'))bubble.textContent='醒了，出发！';
 conductorBtn.classList.remove('sleep');
 snooze=setTimeout(()=>{if(express.open){conductorBtn.classList.add('sleep');bubble.textContent='Z z z …'}},12500)
}
function preview(j){
 if(express.dataset.index===String(j))return;
 express.dataset.index=j;
 choices.forEach((el,n)=>el.classList.toggle('chosen',n===j));
 const mark=$('.posterMark');
 mark.innerHTML='<svg viewBox="0 0 400 400" stroke="currentColor" stroke-width="18" fill="none">'+signs[j]+'</svg>';
 if(!reduce)mark.animate([{scale:'.69',rotate:'15deg',opacity:0},{}],{duration:270,easing:'ease-out'});
 hit(210+j*44)
}
function showExpress(){
 release();line.pan=null;$('#cameo')?.remove();express.showModal();taps=0;wake();
 bubble.textContent='下一站，去哪？';
 choices.forEach((el,n)=>n===page+1?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
 preview(page+1);choices[page+1].focus({preventScroll:true})
}
$('#menuKey').onclick=showExpress;
$('#dismiss').onclick=()=>express.close();
express.onclose=()=>{clearTimeout(snooze);clearTimeout(calm);conductorBtn.classList.remove('sleep')};
express.onpointermove=e=>{
 wake();
 if(!reduce){
  conductorBtn.style.setProperty('--gx',(e.clientX/innerWidth-.68)*28+'px');
  conductorBtn.style.setProperty('--gy',(e.clientY/innerHeight-.42)*13+'px')
 }
};
conductorBtn.onclick=()=>{
 wake();clearTimeout(calm);taps++;
 bubble.textContent=taps>2?'别戳啦！':'喵。车票带了吗？';
 hit(taps>2?125:620);
 if(!reduce)conductorBtn.querySelector('.paw').animate([{transform:'none'},{transform:taps>2?'translate(-180px,-160px) scale(3.6)':'translateY(-42px) rotate(-16deg)',offset:.46},{transform:'none'}],{duration:480,easing:'ease-out'});
 calm=setTimeout(()=>{taps=0;bubble.textContent='下一站，去哪？'},1550)
};
choices.forEach((el,j)=>{
 el.onpointerenter=el.onfocus=()=>preview(j);
 el.onclick=()=>{
  if(!reduce&&j-1!==page){
   const debris=document.createElement('div');debris.id='scraps';
   $('#scraps')?.remove();document.body.append(debris);
   choices.forEach((button,n)=>{
    const r=button.getBoundingClientRect(),piece=document.createElement('span');
    piece.textContent=routes[n][0];
    Object.assign(piece.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',fontSize:getComputedStyle(button).fontSize});
    debris.append(piece);
    piece.animate([{transform:'rotate(-8deg)'},{transform:'translate('+(n%2?85:-70)+'vw,'+(n-3)*14+'vh) rotate('+(n-3)*25+'deg)',opacity:0}],{duration:320+n*19,fill:'both',easing:'cubic-bezier(.6,0,.8,.4)'})
   });
   setTimeout(()=>debris.remove(),500)
  }
  express.close();if(j-1!==page)go(j-1)
 }
});
express.onkeydown=e=>{
 wake();
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();e.stopPropagation();
  choices[(Number(express.dataset.index)+(/Up|Left/.test(e.key)?6:1))%7].focus()
 }
};
function pageShow(i){
 const layer=$('#flash'),j=i+1;
 layer.getAnimations({subtree:true}).forEach(a=>a.cancel());
 layer.className='scene'+j;
 const labels=['R09','WORKS','PROFILE','SKILLS','LAB','CONTACT','NIGHT LINE'];
 layer.innerHTML='<div class="panel"><i></i><i></i><i></i><b>'+labels[j]+'</b></div>';
 const motion=layer.animate([{opacity:1},{opacity:1,offset:.56},{opacity:0}],{duration:790});
 motion.onfinish=()=>{if(!layer.getAnimations().some(a=>a.playState==='running'))layer.replaceChildren()};
 if(j===0)peekNine()
}
function peekNine(){
 $('#peek')?.remove();
 const peek=document.createElement('div');peek.id='peek';peek.innerHTML=kitty;document.body.append(peek);
 peek.animate([{translate:'120% 0'},{translate:'0 0',offset:.26},{translate:'0 0',offset:.68},{translate:'120% 0'}],{duration:1550,delay:470,fill:'both',easing:'ease-in-out'}).onfinish=()=>peek.remove()
}
// Brief corner cameos never capture taps or interrupt rail movement.
function cameo(salute=false){
 if(reduce||page!==5||express.open)return;
 $('#cameo')?.remove();
 const el=document.createElement('div');
 el.id='cameo';el.className=salute?'salute':'pull';el.setAttribute('aria-hidden','true');
 el.innerHTML=kitty+(salute?'<b>全线通关！</b>':'<i></i>');
 mount.append(el);
 el.animate([{translate:'115% 0'},{translate:'0 0',offset:.23},{translate:'0 0',offset:.72},{translate:'115% 0'}],{duration:salute?1700:1050,easing:'ease-out'}).onfinish=()=>el.remove()
}

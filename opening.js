// Play on a fresh home load, never on a hash change or an external deep link.
if(document.body.classList.contains('boarding')){
 const intro=document.createElement('dialog');
 intro.id='departure';
 intro.setAttribute('aria-label','玖号列车长开场动画');
 intro.innerHTML=`<div class="redPrint"></div><div class="rays"></div>
 <div class="opDisc"><b>★</b></div>
 <div class="opArt">${kitty}</div>
 <div class="opName"><small>FANYUJIU　 ★　 R09</small><div>REBEL</div><div>NINE<i>★</i></div><strong>玖号列车长　/　准备发车</strong></div>
 <div class="opSlit"><b>09</b></div>
 <button autofocus>跳过　SKIP ↗</button>`;
 document.body.append(intro);
 function leave(){
  clearTimeout(timer);window.removeEventListener('hashchange',leave);
  intro.close();intro.remove();document.body.classList.remove('boarding')
 }
 const timer=setTimeout(leave,3800);
 intro.showModal();
 intro.querySelector('button').onclick=leave;
 intro.oncancel=e=>{e.preventDefault();leave()};
 intro.onkeydown=e=>{e.stopPropagation();if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();leave()}};
 intro.onwheel=e=>e.stopPropagation();
 window.addEventListener('hashchange',leave);
 intro.onanimationend=e=>{if(e.animationName==='depart')leave()}
}

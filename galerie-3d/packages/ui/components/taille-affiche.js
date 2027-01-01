/* ===== 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm ou poignées à la souris ===== */
{const m=document.getElementById('rte'),ed=m&&m.querySelector('.ed'),RT=window._RT;if(m&&ed&&RT&&!m.querySelector('.stage')){
  const sg=document.createElement('div');sg.className='stage';const pw=document.createElement('div');pw.className='pgw';ed.parentNode.insertBefore(sg,ed);sg.appendChild(pw);pw.appendChild(ed);
  pw.insertAdjacentHTML('beforeend','<i class="pgh r" title="Largeur de l’affiche (glisser)"></i><i class="pgh b" title="Hauteur de l’affiche (glisser)"></i><i class="pgh c" title="Taille de l’affiche (glisser : garde les proportions ; Maj : libre)"></i><span class="pgl"></span>');
  const tb=m.querySelector('.tb');tb.insertAdjacentHTML('afterbegin','<span class="tmo" title="Taille de l’affiche sur le mur">Taille <input data-c="pw" type="number" min="10" max="2000" step="1" title="Largeur (cm)"><span class="hh">×</span><input class="hh" data-c="ph" type="number" min="10" max="2000" step="1" title="Hauteur (cm)"> cm</span><span class="sep tmo"></span>');
  const iw=tb.querySelector('[data-c=pw]'),ih=tb.querySelector('[data-c=ph]'),lb=pw.querySelector('.pgl'),isP=t=>t.kind==='poster'||!!t.img;let bk=null,rb=0;
  const lay=()=>{const t=RT.t;if(!t)return;const K=RT.K,P=isP(t);ed.classList.toggle('pst',P);ed.classList.toggle('pim',!!t.img);pw.classList.toggle('txt',!P);tb.querySelector('.tmo').classList.toggle('txt',!P);
    ed.style.width=t.w*K+'px';ed.style.padding=(12/5.12*K).toFixed(1)+'px '+(24/5.12*K).toFixed(1)+'px';ed.style.height=P?t.h*K+'px':'';ed.style.minHeight=P?'':Math.max(40,2*t.size*K)+'px';
    if(document.activeElement!==iw)iw.value=Math.round(t.w);if(document.activeElement!==ih)ih.value=Math.round(t.h);lb.textContent=P?Math.round(t.w)+' × '+Math.round(t.h)+' cm':'Largeur '+Math.round(t.w)+' cm'};
  const reb=()=>{clearTimeout(rb);rb=setTimeout(()=>{try{buildTexts()}catch(e){signale('textes',e)}},60)};
  const _o=window.rtOpenText;window.rtOpenText=function(t){if(!t)return;const P=isP(t);m.classList.add('tmode');m.hidden=false;const aw=Math.max(300,sg.clientWidth-90),ah=Math.max(220,sg.clientHeight-80);RT.K=Math.max(1.5,Math.min(10,Math.min(aw/t.w,P?ah/t.h:12)));_o.apply(this,arguments);bk={w:t.w,h:t.h,ar:t._ar};lay()};
  const restore=()=>{if(RT.mode==='text'&&RT.t&&bk){RT.t.w=bk.w;RT.t.h=bk.h;if(bk.ar)RT.t._ar=bk.ar;else delete RT.t._ar}};
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=cancel],[data-c=x]'))restore()},true);m.addEventListener('keydown',e=>{if(e.key==='Escape')restore()},true);
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=save]'))setTimeout(()=>{try{fillText()}catch(e){signale('textes',e)}},0)},false);
  const setW=(w,keep)=>{const t=RT.t;if(!t)return;w=Math.max(10,Math.min(2000,w));if(keep&&isP(t)&&t.w>0)t.h=Math.max(10,t.h*w/t.w);t.w=w;t._ar=1;lay();reb()};
  const setH=h=>{const t=RT.t;if(!t||!isP(t))return;t.h=Math.max(10,Math.min(2000,h));t._ar=1;lay();reb()};
  iw.oninput=()=>{const v=+String(iw.value).replace(',','.');if(v>=10)setW(v,false)};ih.oninput=()=>{const v=+String(ih.value).replace(',','.');if(v>=10)setH(v)};
  pw.querySelectorAll('.pgh').forEach(h=>h.addEventListener('pointerdown',e=>{const t=RT.t;if(!t)return;e.preventDefault();h.setPointerCapture(e.pointerId);const x0=e.clientX,y0=e.clientY,w0=t.w,h0=t.h,K=RT.K,k=h.classList[1];
    const mv=ev=>{const dw=(ev.clientX-x0)/K,dh=(ev.clientY-y0)/K;if(k==='r')setW(Math.round(w0+dw),false);else if(k==='b')setH(Math.round(h0+dh));else if(ev.shiftKey){setW(Math.round(w0+dw),false);setH(Math.round(h0+dh))}else{const f=Math.max((w0+dw)/w0,(h0+dh)/h0);t.w=Math.max(10,Math.round(w0*f));t.h=Math.max(10,Math.round(h0*f));t._ar=1;lay();reb()}};
    const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);try{buildTexts()}catch(e){signale('textes',e)}};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}))}}


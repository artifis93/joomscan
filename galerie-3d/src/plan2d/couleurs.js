/* ===== 32. v182 : couleurs du plan 2D — nuancier personnalisable (double-clic sur une couleur = sélecteur TSL façon Photoshop, le réglage est gardé),
   couleur courante sous les loupes dans la barre d'outils (appliquée à la sélection et aux nouvelles formes) ===== */
{const sw=document.getElementById('pxsw');if(sw&&typeof PRIM!=='undefined'&&!document.getElementById('pxfc')){
  const hex2rgb=h=>{h=hexOk(h)||'#000000';return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
  const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const hsl2hex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return rgb2hex(f(0)*255,f(8)*255,f(4)*255)};
  const hex2hsl=hx=>{let [r,g,b]=hex2rgb(hx).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
    if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [Math.round(h),Math.round(s*100),Math.round(l*100)]};
  /* nuancier gardé dans le navigateur */
  let PAL;try{PAL=JSON.parse(localStorage.getItem('g3dPal')||'null')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}if(!Array.isArray(PAL)||PAL.length!==PRIM.length||!PAL.every(c=>hexOk(c)))PAL=PRIM.slice();
  const savePal=()=>{try{localStorage.setItem('g3dPal',JSON.stringify(PAL))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const drawPal=()=>{sw.innerHTML=PAL.map((c,i)=>'<i data-c="'+c+'" data-p="'+i+'" style="background:'+c+'" title="'+c+' — double-clic : régler cette couleur (TSL)"></i>').join('')+'<i data-c="" class="none" title="Couleur par défaut"></i>';try{colFill()}catch(e){signale('couleurs',e)}};
  drawPal();
  const hint=document.createElement('div');hint.className='lbl small';hint.id='pxswh';hint.textContent='Double-clic sur une couleur : la régler en TSL (teinte, saturation, luminosité). Le réglage est gardé dans le nuancier.';sw.after(hint);
  /* couleur courante (barre d'outils, sous les loupes) */
  let FC=null;try{FC=hexOk(localStorage.getItem('g3dFc'))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const zb=document.querySelector('#pxtools [data-tool=zoomout]');const chip=document.createElement('button');chip.id='pxfc';chip.type='button';
  chip.title='Couleur courante — clic : la choisir (TSL). Elle s’applique aux formes sélectionnées et aux nouvelles formes dessinées.';
  const stc=document.createElement('style');stc.textContent='#pxfc{display:flex;align-items:center;justify-content:center;padding:0}#pxfc span{width:22px;height:22px;border:1px solid #555;border-radius:3px;box-shadow:inset 0 0 0 2px #fff;display:block}#pxfc span.none{background:linear-gradient(135deg,#fff 45%,#d33 46%,#d33 54%,#fff 55%)!important}'+
    '#pxtsl{position:fixed;z-index:calc(var(--z-modal) + 7);background:#f3f3f3;border:1px solid #999;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:12px 14px;font:13px system-ui,sans-serif;color:#222;user-select:none}#pxtsl h5{margin:0 0 10px;font-size:13px}#pxtsl .bd{display:flex;gap:12px}#pxtsl canvas{border:1px solid #888;cursor:crosshair;touch-action:none;display:block}'+
    '#pxtsl .cl{display:grid;gap:6px;align-content:start;width:118px}#pxtsl .pv{height:52px;border:1px solid #888;display:grid;grid-template-rows:1fr 1fr}#pxtsl .pv b{font-size:10px;font-weight:600;padding:2px 4px;color:#fff;text-shadow:0 0 2px #000}#pxtsl label{display:flex;justify-content:space-between;align-items:center;gap:6px}#pxtsl input{width:62px;height:24px;border:1px solid #bbb;border-radius:4px;padding:0 5px;font:inherit;box-sizing:border-box}#pxtsl .ft{display:flex;gap:6px;justify-content:flex-end;margin-top:12px}#pxtsl .ft button{height:28px;padding:0 12px;border:1px solid #999;border-radius:5px;background:#fff;cursor:pointer}#pxtsl .ft .ok{background:#2f4fd8;color:#fff;border-color:#2f4fd8}#pxtsl .ft .df{margin-right:auto}';
  document.head.appendChild(stc);
  const showFC=()=>{chip.innerHTML='<span'+(FC?' style="background:'+FC+'"':' class="none"')+'></span>';chip.setAttribute('aria-label','Couleur courante '+(FC||'par défaut'))};
  const setFC=c=>{FC=c?hexOk(c):null;try{if(FC)localStorage.setItem('g3dFc',FC);else localStorage.removeItem('g3dFc')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}showFC()};
  window._pxFC=()=>FC;showFC();if(zb)zb.after(chip);else document.getElementById('pxtools').appendChild(chip);
  /* sélecteur TSL : carré saturation × luminosité, barre de teinte, champs T / S / L / Hex, aperçu nouvelle / actuelle */
  let PK=null;
  function openTSL(init,o){closeTSL(false);const h0=hexOk(init)||'#868e96';let [H,Sa,L]=hex2hsl(h0);const W=200,HH=150;
    const d=document.createElement('div');d.id='pxtsl';d.setAttribute('role','dialog');d.setAttribute('aria-label','Sélecteur de couleur TSL');
    d.innerHTML='<h5>'+(o.title||'Couleur')+'</h5><div class="bd"><canvas id="tslq" width="'+W+'" height="'+HH+'" title="Horizontal : saturation · vertical : luminosité"></canvas><canvas id="tslh" width="18" height="'+HH+'" title="Teinte"></canvas>'+
      '<div class="cl"><div class="pv"><b id="tsln">nouvelle</b><b id="tslo" style="background:'+h0+'">actuelle</b></div><label>T<input id="tslT" type="number" min="0" max="360"></label><label>S %<input id="tslS" type="number" min="0" max="100"></label><label>L %<input id="tslL" type="number" min="0" max="100"></label><label>Hex<input id="tslX" type="text" maxlength="7"></label></div></div>'+
      '<div class="ft">'+(o.def?'<button type="button" class="df" id="tsld" title="Revenir à la couleur par défaut (sans couleur)">Par défaut</button>':'')+'<button type="button" id="tslc">Annuler</button><button type="button" class="ok" id="tslok">OK</button></div>';
    document.body.appendChild(d);const g=id=>d.querySelector('#'+id),q=g('tslq'),hb=g('tslh'),qc=q.getContext('2d'),hc=hb.getContext('2d');
    const cur=()=>hsl2hex(H,Sa,L);
    const paint=()=>{const im=qc.createImageData(W,HH);for(let y=0;y<HH;y++){const l=100-y/(HH-1)*100;for(let x=0;x<W;x++){const [r,gg,b]=hex2rgb(hsl2hex(H,x/(W-1)*100,l)),k=(y*W+x)*4;im.data[k]=r;im.data[k+1]=gg;im.data[k+2]=b;im.data[k+3]=255}}qc.putImageData(im,0,0);
      const X=Sa/100*(W-1),Y=(1-L/100)*(HH-1);qc.lineWidth=2;qc.strokeStyle=L>55?'#000':'#fff';qc.beginPath();qc.arc(X,Y,5,0,7);qc.stroke();
      const gr=hc.createLinearGradient(0,0,0,HH);for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+(i*60)+',100%,50%)');hc.fillStyle=gr;hc.fillRect(0,0,18,HH);const hy=H/360*(HH-1);hc.fillStyle='#fff';hc.strokeStyle='#000';hc.lineWidth=1;hc.fillRect(0,hy-2,18,4);hc.strokeRect(.5,hy-2.5,17,5);
      const c=cur();g('tsln').style.background=c;const ae=document.activeElement;if(ae!==g('tslT'))g('tslT').value=H;if(ae!==g('tslS'))g('tslS').value=Sa;if(ae!==g('tslL'))g('tslL').value=L;if(ae!==g('tslX'))g('tslX').value=c;if(o.live)o.live(c)};
    const drag=(cv,fn)=>{cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);fn(e);const mv=ev=>fn(ev),up=()=>{cv.removeEventListener('pointermove',mv);cv.removeEventListener('pointerup',up)};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerup',up)})};
    drag(q,e=>{const r=q.getBoundingClientRect();Sa=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*100);L=Math.round((1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)))*100);paint()});
    drag(hb,e=>{const r=hb.getBoundingClientRect();H=Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*360)%360;paint()});
    [['tslT',v=>H=((v%360)+360)%360],['tslS',v=>Sa=Math.max(0,Math.min(100,v))],['tslL',v=>L=Math.max(0,Math.min(100,v))]].forEach(([id,f])=>g(id).addEventListener('input',e=>{const v=parseFloat(e.target.value);if(isFinite(v)){f(Math.round(v));paint()}}));
    g('tslX').addEventListener('change',e=>{const h=hexOk(e.target.value);if(h){[H,Sa,L]=hex2hsl(h);paint()}else e.target.value=cur()});
    g('tslok').onclick=()=>{const c=cur();closeTSL(true);o.ok&&o.ok(c)};g('tslc').onclick=()=>closeTSL(false);if(g('tsld'))g('tsld').onclick=()=>{closeTSL(true);o.ok&&o.ok(null)};
    d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();if(e.target.id==='tslX')g('tslX').dispatchEvent(new Event('change'));g('tslok').click()}else if(e.key==='Escape')closeTSL(false)});
    const R=(o.at||document.getElementById('plx')).getBoundingClientRect(),w=d.offsetWidth,hh=d.offsetHeight;
    d.style.left=Math.max(8,Math.min(innerWidth-w-8,o.at?R.left-w-12:R.left+R.width/2-w/2))+'px';d.style.top=Math.max(8,Math.min(innerHeight-hh-8,o.at?R.top-20:R.top+R.height/2-hh/2))+'px';
    PK={d,o};paint();g('tslok').focus()}
  function closeTSL(okd){if(!PK)return;const{d,o}=PK;PK=null;d.remove();if(!okd&&o.cancel)o.cancel()}
  window.pxTSL=openTSL;
  /* double-clic sur une couleur du nuancier : la régler, le réglage est gardé ; un clic simple la rend aussi courante */
  sw.addEventListener('click',e=>{const i=e.target.closest('i');if(i&&i.dataset.c)setFC(i.dataset.c)});
  sw.addEventListener('dblclick',e=>{const i=e.target.closest('i[data-p]');if(!i)return;const p=+i.dataset.p;
    openTSL(PAL[p],{title:'Couleur '+(p+1)+' du nuancier',at:i,ok:c=>{if(!c)return;PAL[p]=c;savePal();drawPal();setFC(c);if(PX.ms.length)pxSetColor(c)}})});
  chip.onclick=()=>{const q=PX.sel,init=FC||(q&&hexOk(q.fill))||'#868e96';
    openTSL(init,{title:'Couleur courante',def:true,at:chip,ok:c=>{setFC(c);if(PX.ms.length&&!(typeof shLk==='function'&&PX.lk.sh&&shLk()))pxSetColor(c||'')}})};
  /* nouvelles formes dessinées : elles prennent la couleur courante */
  const DRAW=['rect','wall','circle','L','T','Lr'];let before=null;
  pxc.parentNode.addEventListener('pointerdown',e=>{before=e.target===pxc&&DRAW.includes(PX.tool)?new Set(S.rects):null},true);
  addEventListener('pointerup',()=>{if(!before)return;const B=before;before=null;setTimeout(()=>{if(!FC)return;const nw=(S.rects||[]).filter(q=>!B.has(q)&&!q.base&&!q.fill);if(!nw.length)return;nw.forEach(q=>q.fill=FC);try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},0)},true);
}}


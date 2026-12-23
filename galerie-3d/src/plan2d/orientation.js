/* ===== 33. v183 : plan 2D façon Illustrator — orientation libre des formes (barre du haut : saisie + réglages prédéfinis),
   flèche de rotation en approchant un coin de la sélection (Maj : par 15°), petits ronds d'arrondi dans les coins
   (flèche noire : tous les coins, flèche blanche : un seul coin, Alt+clic : arrondi → inversé → chanfrein),
   « Options d'arrondi » dans les propriétés (un réglage par coin, chaîne pour les lier) ===== */
{
  const RAD=Math.PI/180;
  const ori=pxOri,norm=pxNorm;
  const ctr=P=>{const b=bboxOf(P);return [(b.x0+b.x1)/2,(b.z0+b.z1)/2]};
  const rotPt=(p,C,cw)=>{const f=-cw*RAD,co=Math.cos(f),si=Math.sin(f),x=p[0]-C[0],z=p[1]-C[1];return [C[0]+x*co-z*si,C[1]+x*si+z*co]};
  
  function rotQ(q,cw,C){const a0=ori(q),own=ctr(shapePoly(q));C=C||own;const k=Math.round(cw/90);
    if(Math.abs(cw-k*90)<1e-6){const n=((-k)%4+4)%4;for(let i=0;i<n;i++){const cx=q.x+q.w/2,cz=q.z+q.d/2;q.r=((q.r|0)+1)%4;[q.w,q.d]=[q.d,q.w];q.x=cx-q.w/2;q.z=cz-q.d/2}
      const nc=rotPt(own,C,cw);q.x=rd3(q.x+nc[0]-own[0]);q.z=rd3(q.z+nc[1]-own[1])}
    else{toPoly(q);setPts(q,shapePoly(q).map(p=>rotPt(p,C,cw)))}
    q.ang=norm(a0+cw)}
  window.pxSetOri=(q,v)=>{if(!q||orLk([q])){orMsg();return}const d=norm(v)-ori(q);if(Math.abs(d)<.05)return;pxSnap();rotQ(q,d);pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()};

  /* ---------- arrondis : q.cr = rayon par coin (m), q.ck = type par coin ('a' arrondi, 'i' inversé, 'c' chanfrein) ---------- */
  const canRound=q=>q&&!q.base&&q.t!=='circle';
  const corners=q=>{const P=shapePoly(q),N=P.length;return P.map((V,i)=>{const A=P[(i-1+N)%N],B=P[(i+1)%N],l1=Math.hypot(A[0]-V[0],A[1]-V[1]),l2=Math.hypot(B[0]-V[0],B[1]-V[1]);
    if(l1<1e-6||l2<1e-6)return null;const u1=[(A[0]-V[0])/l1,(A[1]-V[1])/l1],u2=[(B[0]-V[0])/l2,(B[1]-V[1])/l2],c=Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1])),al=Math.acos(c);
    if(al<.05||al>Math.PI-.02)return null;let b=[u1[0]+u2[0],u1[1]+u2[1]];const bl=Math.hypot(b[0],b[1])||1;b=[b[0]/bl,b[1]/bl];
    return {i,V,u1,u2,b,al,s:Math.sin(al/2),max:Math.min(l1,l2)/2*Math.tan(al/2)}})};
  const arrOf=(q,N)=>{const ok=a=>Array.isArray(a)&&a.length===N;return {cr:ok(q.cr)?q.cr:Array(N).fill(0),ck:ok(q.ck)?q.ck:Array(N).fill('a')}};
  window.pxRoundPoly=q=>{const P=shapePoly(q);if(!canRound(q)||!Array.isArray(q.cr)||q.cr.length!==P.length||!q.cr.some(r=>r>0))return P;
    const C=corners(q),{cr,ck}=arrOf(q,P.length),out=[];
    P.forEach((V,i)=>{const k=C[i],r0=+cr[i]||0;if(!k||r0<=0){out.push(V);return}const r=Math.min(r0,k.max),t=r/Math.tan(k.al/2),A=[V[0]+k.u1[0]*t,V[1]+k.u1[1]*t],B=[V[0]+k.u2[0]*t,V[1]+k.u2[1]*t],ty=ck[i]||'a';
      if(ty==='c'){out.push(A,B);return}
      const O=ty==='i'?V:[V[0]+k.b[0]*r/k.s,V[1]+k.b[1]*r/k.s],R0=ty==='i'?t:r;let a0=Math.atan2(A[1]-O[1],A[0]-O[0]),a1=Math.atan2(B[1]-O[1],B[0]-O[0]),da=a1-a0;
      while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const n=Math.max(3,Math.ceil(Math.abs(da)/(Math.PI/18)));
      for(let j=0;j<=n;j++){const a=a0+da*j/n;out.push([O[0]+R0*Math.cos(a),O[1]+R0*Math.sin(a)])}});
    return out};
  /* petits ronds dans les coins */
  const wOn=()=>(PX.tool==='sel'||PX.tool==='dsel')&&PX.ms.length===1&&PX.lv.sh&&canRound(PX.ms[0])&&!PX.mode;
  const widgets=()=>{const q=PX.ms[0];if(!q)return [];const P=shapePoly(q);if(P.length>12||Math.max(q.w,q.d)*PX.v.ps<40)return [];const C=corners(q),{cr}=arrOf(q,P.length),off=16/PX.v.ps;
    return C.filter(Boolean).map(k=>{const r=Math.min(+cr[k.i]||0,k.max),dd=Math.max(off,r/k.s),p=[k.V[0]+k.b[0]*dd,k.V[1]+k.b[1]*dd];return {...k,r,X:sx(p[0]),Y:sz(p[1])}})};
  const WG={d:null};
  PXC.dessin.push(()=>{try{const c=pxx;
    if(wOn()||WG.d){widgets().forEach(w=>{c.save();c.fillStyle='#fff';c.strokeStyle='#2f6fe0';c.lineWidth=1.4;c.beginPath();c.arc(w.X,w.Y,4.6,0,7);c.fill();c.stroke();c.fillStyle='#2f6fe0';c.beginPath();c.arc(w.X,w.Y,1.7,0,7);c.fill();c.restore()});
      if(WG.d){const t='Rayon '+fmN(WG.d.r)+' m'+(WG.d.all?' (tous les coins)':'');c.save();c.font='600 12px system-ui';c.textAlign='left';const tw=c.measureText(t).width+10;c.fillStyle='#2f6fe0';c.fillRect(WG.d.X+12,WG.d.Y+10,tw,18);c.fillStyle='#fff';c.textBaseline='middle';c.fillText(t,WG.d.X+17,WG.d.Y+19.5);c.restore()}}
    if(RT.d){const t=fmN(Math.round(RT.d.cw*10)/10)+'°';c.save();c.font='600 12px system-ui';c.textAlign='left';const tw=c.measureText(t).width+10;c.fillStyle='#212529';c.fillRect(RT.d.X+14,RT.d.Y+12,tw,18);c.fillStyle='#fff';c.textBaseline='middle';c.fillText(t,RT.d.X+19,RT.d.Y+21.5);c.restore()}
  }catch(e){console.warn('[Galerie3D] coins',e)}});
  const XY=pxPt;
  const act=pxAct;
  const KN={a:'arrondi',i:'inversé',c:'chanfrein'},NXT={a:'i',i:'c',c:'a'};
  /* ---------- rotation par les coins ---------- */
  const RT={d:null};
  const rotZone=(X,Y)=>{if(PX.tool!=='sel'||!PX.ms.length||!PX.lv.sh||PX.mode)return null;const b=bboxOf(PX.ms.flatMap(q=>shapePoly(q))),L=sx(b.x0),R=sx(b.x1),T=sz(b.z1),B=sz(b.z0);
    if(X>=L-3&&X<=R+3&&Y>=T-3&&Y<=B+3)return null;for(const [cx,cy] of [[L,T],[R,T],[L,B],[R,B]]){const d=Math.hypot(X-cx,Y-cy);if(d>8&&d<26)return {b}}return null};
  const RCC={},rotCur=(X,Y,C)=>{let a=Math.round((Math.atan2(Y-sz(C[1]),X-sx(C[0]))*180/Math.PI+135)/15)*15;a=((a%360)+360)%360;return RCC[a]||(RCC[a]='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g transform="rotate('+a+' 12 12)"><path d="M5 14a8 8 0 0 1 9-9" fill="none" stroke="#fff" stroke-width="4"/><path d="M5 14a8 8 0 0 1 9-9" fill="none" stroke="#000" stroke-width="1.6"/><path d="M12 2l4 3-4 3z M2 12l3 4 3-4z" fill="#000" stroke="#fff" stroke-width=".8"/></g></svg>')+'") 12 12, alias')};
  window._pxRotCur=rotCur;
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||e.button>0||PX.space||document.getElementById('plx').hidden)return;const [X,Y]=XY(e);
    /* rond d'arrondi */
    if(wOn()){const w=widgets().find(w=>Math.hypot(w.X-X,w.Y-Y)<=7);if(w){e.stopPropagation();e.preventDefault();const q=PX.ms[0];if(orLk([q])){orMsg();return}
      const N=shapePoly(q).length,{cr,ck}=arrOf(q,N),all=PX.tool==='sel';pxSnap();q.cr=cr.slice();q.ck=ck.slice();
      if(e.altKey){const nt=NXT[q.ck[w.i]||'a'];if(all)q.ck=q.ck.map(()=>nt);else q.ck[w.i]=nt;act('Coin '+KN[nt]);pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();pxMsg('Coin'+(all?'s':'')+' : '+KN[nt]+' (Alt+clic pour changer encore).');return}
      const gx=wx(X),gz=wz(Y),d0=(gx-w.V[0])*w.b[0]+(gz-w.V[1])*w.b[1];WG.d={q,i:w.i,all,V:w.V,b:w.b,s:w.s,d0,r0:w.r,r:w.r,X,Y,n:0};act(all?'Arrondir les coins':'Arrondir un coin');try{pxc.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}pxDraw();return}}
    /* flèche de rotation */
    const z=rotZone(X,Y);if(z){e.stopPropagation();e.preventDefault();if(orLk(PX.ms)){orMsg();return}const C=[(z.b.x0+z.b.x1)/2,(z.b.z0+z.b.z1)/2];pxSnap();
      RT.d={L:PX.ms.map(q=>({q,s:JSON.stringify(q)})),C,a0:Math.atan2(wz(Y)-C[1],wx(X)-C[0]),cw:0,X,Y};act(PX.ms.length>1?'Pivoter '+PX.ms.length+' formes':'Pivoter');try{pxc.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}pxDraw()}},true);
  addEventListener('pointermove',e=>{const [X,Y]=XY(e);
    if(WG.d){e.stopPropagation();const D=WG.d,q=D.q,gx=wx(X),gz=wz(Y),d=(gx-D.V[0])*D.b[0]+(gz-D.V[1])*D.b[1],C=corners(q);let r=Math.max(0,D.r0+(d-D.d0)*D.s);r=Math.round(r*100)/100;
      if(D.all)q.cr=q.cr.map((_,i)=>C[i]?Math.min(r,Math.round(C[i].max*100)/100):0);else q.cr[D.i]=C[D.i]?Math.min(r,Math.round(C[D.i].max*100)/100):0;D.r=D.all?r:q.cr[D.i];D.X=X;D.Y=Y;D.n++;pxDraw();return}
    if(RT.d){e.stopPropagation();const D=RT.d;let cw=-(Math.atan2(wz(Y)-D.C[1],wx(X)-D.C[0])-D.a0)/RAD;while(cw>180)cw-=360;while(cw<=-180)cw+=360;cw=e.shiftKey?Math.round(cw/15)*15:Math.round(cw);
      if(cw!==D.cw){D.cw=cw;D.L.forEach(({q,s})=>{Object.keys(q).forEach(k=>delete q[k]);Object.assign(q,JSON.parse(s));if(cw)rotQ(q,cw,D.C)})}D.X=X;D.Y=Y;pxc.style.cursor=rotCur(X,Y,D.C);pxDraw();return}
  },true);
  pxc.addEventListener('pointermove',e=>{if(WG.d||RT.d||PX.mode||PX.space)return;const X=e.offsetX,Y=e.offsetY;{const z=rotZone(X,Y);if(z){pxc.style.cursor=rotCur(X,Y,[(z.b.x0+z.b.x1)/2,(z.b.z0+z.b.z1)/2]);return}}if(wOn()&&widgets().some(w=>Math.hypot(w.X-X,w.Y-Y)<=7))pxc.style.cursor='pointer'});
  addEventListener('pointerup',()=>{if(WG.d){const D=WG.d;WG.d=null;if(D.n)pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}
    if(RT.d){const D=RT.d;RT.d=null;if(D.cw){pxApply()}else D.L.forEach(({q,s})=>{Object.keys(q).forEach(k=>delete q[k]);Object.assign(q,JSON.parse(s))});try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}},true);

  /* ---------- « Options d'arrondi » dans les propriétés ---------- */
  const anchor=[...document.querySelectorAll('#pxside .lbl')].find(l=>l.textContent.trim()==='Dupliquer');
  const box=document.createElement('div');box.id='pxround';
  const st=document.createElement('style');st.textContent='#pxround{padding:2px 10px 8px}#pxround .lbl{padding:6px 0 4px}#pxround .g4{display:grid;grid-template-columns:1fr 26px 1fr;gap:6px 6px;align-items:center}#pxround .crc{display:grid;grid-template-columns:16px 1fr;align-items:center;gap:3px 4px;min-width:0}#pxround .crc svg{flex:none}#pxround .crc select{grid-column:1/3;max-width:none;width:100%}#pxround .row select{max-width:90px}#pxround .row input{width:60px!important;flex:none!important}#pxround input{width:100%!important;min-width:0!important;max-width:none!important;flex:1 1 auto!important;height:24px!important;min-height:0!important;border:1px solid #bbb!important;border-radius:4px!important;padding:0 5px!important;font:inherit!important;box-sizing:border-box;background:#fff!important}#pxround select{height:24px;border:1px solid #bbb;border-radius:4px;font:inherit;max-width:80px}#pxround .lk{grid-row:1/3;grid-column:2;width:24px;height:30px;border:1px solid #999;border-radius:5px;background:#ddd;cursor:pointer;padding:0;font-size:14px}#pxround .lk.on{background:#9aa;color:#fff}#pxround .gn{display:grid;gap:5px}#pxround .row{display:flex;align-items:center;gap:6px}#pxround .row b{font-weight:500;width:46px}#pxround small{color:#666;display:block;margin-top:5px;line-height:1.3}#pxround.off{display:none}';
  document.head.appendChild(st);
  if(anchor)anchor.before(box);else (document.getElementById('pxside')||pxc.parentNode).appendChild(box);
  let LINK=true;try{LINK=localStorage.getItem('g3dCrLink')!=='0'}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const ico=k=>'<svg width="16" height="16" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" fill="none" stroke="#888" stroke-width="1.6"/><rect x="'+(k[1]==='l'?1:10)+'" y="'+(k[0]==='t'?1:10)+'" width="5" height="5" fill="#2f6fe0"/></svg>';
  const v2=x=>String(Math.round((+x||0)*100)/100).replace('.',',');
  const field=(i,r,k)=>'<input data-ci="'+i+'" type="text" inputmode="decimal" value="'+v2(r)+'" title="Rayon en mètres"><select data-ct="'+i+'" title="Forme de l’arrondi"><option value="a"'+(k==='a'?' selected':'')+'>Arrondi</option><option value="i"'+(k==='i'?' selected':'')+'>Inversé</option><option value="c"'+(k==='c'?' selected':'')+'>Chanfrein</option></select>';
  let SIG='';
  function fillR(){const q=PX.ms.length===1?PX.ms[0]:null;if(!q||!canRound(q)){box.classList.add('off');SIG='';if(q&&q.base)box.classList.add('off');return}box.classList.remove('off');
    const P=shapePoly(q),N=P.length,{cr,ck}=arrOf(q,N),sig=S.rects.indexOf(q)+'|'+N+'|'+cr.join(',')+'|'+ck.join('')+'|'+LINK+'|'+(orLk([q])?1:0);if(sig===SIG&&box.firstChild)return;if(box.contains(document.activeElement))return;SIG=sig;
    let h='<div class="lbl">Options d’arrondi — rayon (m) et forme de chaque coin</div>';
    if(N===4){const sc=[(p=>-p[0]+p[1]),(p=>p[0]+p[1]),(p=>-p[0]-p[1]),(p=>p[0]-p[1])],used=new Set(),id=sc.map(f=>{let bi=-1,bv=-1e9;P.forEach((p,i)=>{if(!used.has(i)&&f(p)>bv){bv=f(p);bi=i}});used.add(bi);return bi});
      h+='<div class="g4"><span class="crc">'+ico('tl')+field(id[0],cr[id[0]],ck[id[0]])+'</span><button type="button" class="lk'+(LINK?' on':'')+'" title="'+(LINK?'Coins liés : un réglage s’applique aux 4 coins (cliquer pour les délier)':'Coins indépendants (cliquer pour les lier)')+'">'+(LINK?'🔗':'⛓')+'</button><span class="crc">'+ico('tr')+field(id[1],cr[id[1]],ck[id[1]])+'</span>'+
        '<span class="crc">'+ico('bl')+field(id[2],cr[id[2]],ck[id[2]])+'</span><span class="crc">'+ico('br')+field(id[3],cr[id[3]],ck[id[3]])+'</span></div>'}
    else if(N<=12){h+='<div class="row"><button type="button" class="lk'+(LINK?' on':'')+'" style="grid-row:auto;height:24px" title="Lier / délier les coins">'+(LINK?'🔗':'⛓')+'</button><span>'+(LINK?'Coins liés':'Coins indépendants')+'</span></div><div class="gn">'+P.map((_,i)=>'<div class="row"><b>Coin '+(i+1)+'</b>'+field(i,cr[i],ck[i])+'</div>').join('')+'</div>'}
    else h+='<small>Trop de coins pour un réglage un par un ('+N+').</small>';
    h+='<small>Dans le plan : glissez un petit rond d’un coin vers l’intérieur (flèche noire : tous les coins, flèche blanche : ce coin seulement). Alt+clic sur un rond : arrondi → inversé → chanfrein.</small>';
    box.innerHTML=h;box.querySelectorAll('input,select,button').forEach(el=>el.disabled=orLk([q]))}
  box.addEventListener('click',e=>{if(!e.target.closest('.lk'))return;LINK=!LINK;try{localStorage.setItem('g3dCrLink',LINK?'1':'0')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}SIG='';fillR()});
  box.addEventListener('change',e=>{const q=PX.ms[0];if(!q||!canRound(q)||orLk([q]))return;const N=shapePoly(q).length,{cr,ck}=arrOf(q,N),C=corners(q);pxSnap();q.cr=cr.slice();q.ck=ck.slice();
    const el=e.target;if(el.dataset.ci!==undefined){let v=parseFloat(String(el.value).replace(',','.'));if(!isFinite(v)||v<0)v=0;const i=+el.dataset.ci,set=j=>{q.cr[j]=C[j]?Math.min(v,Math.round(C[j].max*100)/100):0};if(LINK)q.cr.forEach((_,j)=>set(j));else set(i)}
    else if(el.dataset.ct!==undefined){const i=+el.dataset.ct;if(LINK)q.ck=q.ck.map(()=>el.value);else q.ck[i]=el.value}
    act(el.dataset.ct!==undefined?'Forme des coins : '+KN[el.value]:'Rayon des coins');SIG='';pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();fillR()});
  box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur()}});
  PXC.fiche.push(()=>{try{fillR()}catch(err){console.warn('[Galerie3D] arrondis',err)}});
  fillR();
}


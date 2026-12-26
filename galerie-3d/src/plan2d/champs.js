/* ---- Champs numériques, boutons, panneaux ---- */
[['pxx','x'],['pxz','z'],['pxw','w'],['pxd','d'],['pxt','th']].forEach(([id,k])=>$(id).onchange=e=>{const r=PX.sel;if(!r||PX.ms.length!==1)return;if(orLk([r])){orMsg();pxFill();return}pxSnap();r[k]=+e.target.value||0;if(r.t==='circle'&&$('pxlk').checked&&(k==='w'||k==='d'))r.w=r.d=r[k];r.w=Math.max(.1,r.w);r.d=Math.max(.1,r.d);r.th=Math.max(.05,r.th||.3);pxApply();pxFill();pxDraw()});
document.querySelectorAll('#plx [data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
document.querySelectorAll('#plx [data-al]').forEach(b=>b.onclick=()=>pxAlign(b.dataset.al));
document.querySelectorAll('#plx [data-pf]').forEach(b=>b.onclick=()=>pxPath(b.dataset.pf));
document.querySelectorAll('#plx [data-pt]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#plx [data-pt]').forEach(x=>x.classList.toggle('on',x===b));$('ptal').hidden=b.dataset.pt!=='al';$('ptpf').hidden=b.dataset.pt!=='pf';$('ptsl').hidden=b.dataset.pt!=='sl'});
[['grid','tg_grid'],['mag','tg_mag'],['rul','tg_rul']].forEach(([k,id])=>$(id).onclick=()=>{PX[k]=!PX[k];pxFill();pxDraw()});
$('pxord').onclick=e=>{const b=e.target.closest('button'),r=e.target.closest('.or');if(!r)return;const id=r.dataset.id,hung=works.filter(k=>k.wall>=0),i=hung.findIndex(k=>k.id===id);
  if(b&&b.dataset.d==='up'&&i>0){ordMove(id,hung[i-1].id,true);return}
  if(b&&b.dataset.d==='dn'&&i<hung.length-1){ordMove(id,hung[i+1].id,false);return}
  const k=hung[i];if(!k)return;const q=slotsNow().find(z=>slotMatch(z,k));if(q){PX.ss=[{wall:q.wall,a:q.a,y:q.y}];const g=slotPts(q);if(g){PX.v.ox+=W_()/2-sx(g.c[0]);PX.v.oy+=H_()/2-sz(g.c[1])}}ordSig='';pxFill();pxDraw()};
let ordDrag=null;$('pxord').ondragstart=e=>{const r=e.target.closest('.or');if(r){ordDrag=r.dataset.id;e.dataTransfer.setData('text/plain',ordDrag)}};
$('pxord').ondragover=e=>{if(ordDrag)e.preventDefault()};
$('pxord').ondrop=e=>{e.preventDefault();const r=e.target.closest('.or');if(!ordDrag||!r||r.dataset.id===ordDrag){ordDrag=null;return}const hung=works.filter(k=>k.wall>=0),a=hung.findIndex(k=>k.id===ordDrag),b=hung.findIndex(k=>k.id===r.dataset.id);ordMove(ordDrag,r.dataset.id,a<b?false:true);ordDrag=null};
$('pxordr').onclick=()=>{const sl=slotsNow(),rank=k=>{const q=sl.find(z=>slotMatch(z,k));return q?q.n:1e6},hung=works.filter(k=>k.wall>=0).sort((p,q)=>rank(p)-rank(q));let i=0;works=works.map(k=>k.wall>=0?hung[i++]:k);ordAfter();pxMsg('Œuvres ordonnées selon les numéros de repère.')};
$('pxdel').onclick=pxDelete;$('pxdup').onclick=pxDup;$('pxdupt').onclick=pxDup;
$('pxrep').onclick=()=>pxRep(+$('pxrn').value||1,+$('pxrdx').value||0,+$('pxrdz').value||0);
document.querySelector('#pxtools [data-tool=hand]').ondblclick=()=>pxFit();document.querySelector('#pxtools [data-tool=zoom]').ondblclick=()=>{PX.v.ps=40;pxStatus();pxDraw()};
document.querySelector('#pxtools [data-tool=zoomout]').ondblclick=()=>{PX.v.ps=40;pxStatus();pxDraw()};
$('pxsw').innerHTML=PRIM.map(c=>'<i data-c="'+c+'" style="background:'+c+'" title="'+c+'"></i>').join('')+'<i data-c="" class="none" title="Couleur par défaut"></i>';
$('pxsw').onclick=e=>{const i=e.target.closest('i');if(i)pxSetColor(i.dataset.c)};
$('pxcol').oninput=e=>pxSetColor(e.target.value);
$('pxhex').onchange=e=>{const h=hexOk(e.target.value);if(h)pxSetColor(h);else{pxMsg('Code couleur invalide : utilisez #RRGGBB.',true);colFill()}};
['pxcr','pxcg2','pxcb'].forEach(id=>$(id).onchange=()=>pxSetColor(fromRGB($('pxcr').value,$('pxcg2').value,$('pxcb').value)));
$('pxc3').onchange=e=>{const L=PX.ms.filter(q=>q.fill);if(!L.length)return;pxSnap();L.forEach(q=>{q.c3=e.target.checked;if(!q.c3){let o=0;for(const z of S.rects){if(z===q){for(let k=0;k<pxN(z);k++){const f=sf(o+k);f.c='#e2e2e2';f.t='murblanc'}break}o+=pxN(z)}}});pxApply();pxFill();pxDraw();pxMsg(e.target.checked?'La couleur est aussi appliquée aux murs de ces formes en 3D.':'Les murs de ces formes sont redevenus blancs en 3D.')};
/* Ouverture */
$('pxdw').onchange=e=>{const b=S.rects[0];if(!b||!b.base)return;pxSnap();doorMut(()=>{S.door.w=Math.max(.8,+e.target.value||3.5);doorClamp()});pxFill();pxDraw()};
$('pxda').onchange=e=>{const b=S.rects[0];if(!b||!b.base)return;pxSnap();doorMut(()=>{S.door.a=+e.target.value||0;doorClamp()});pxFill();pxDraw()};
$('pxdc').onclick=()=>{pxSnap();doorMut(()=>{S.door.a=0});pxFill();pxDraw()};
$('pxdx').onclick=()=>{const b=S.rects[0];if(!b||!b.base)return;pxSnap();const g=doorSeg(b);doorMut(()=>{if(g&&g.closed){S.door.w=3.5;doorClamp()}else S.door.w=.4});pxFill();pxDraw()};
/* Emplacements */
/* l'espacement tapé ne vaut qu'après « Appliquer » (avant : les repères automatiques changeaient aussitôt et des tableaux perdaient le leur) */
$('pxsg').onchange=e=>{xmat();S.slotGap=Math.max(.3,Math.min(10,+e.target.value||4));pxFill()};
$('pxsap').onclick=()=>slotApply($('pxsscope').value==='all');
$('pxsre').onclick=()=>{slotApply(true)};
$('pxsst').onclick=()=>{if(PX.ss.length)slotStart(PX.ss[0])};
$('pxsdel').onclick=()=>slotDel(PX.ss);
$('pxssp').onclick=slotSpaceSel;
$('pxsa').onchange=e=>{const s=PX.ss[0];if(!s||PX.ss.length!==1)return;pxSnap();xmat();const c=S.crosses.find(z=>skm(s,z));if(!c)return;const m=slotMatches(c),ed=GE.E[c.wall],lim=Math.max(0,ed.len/2-.4),a=Math.max(-lim,Math.min(lim,+e.target.value||0));m.w.forEach(w=>w.a=a);m.t.forEach(t=>t.a=a);c.a=a;PX.ss=[{wall:c.wall,a:c.a,y:c.y}];slotCommit()};
$('pxsy').onchange=e=>{const s=PX.ss[0];if(!s||PX.ss.length!==1)return;pxSnap();xmat();const c=S.crosses.find(z=>skm(s,z));if(!c)return;const m=slotMatches(c),y=Math.max(.6,Math.min(h-.4,+e.target.value||1.5));m.w.forEach(w=>w.y=y);c.y=m.w[0]?m.w[0].y:y;PX.ss=[{wall:c.wall,a:c.a,y:c.y}];slotCommit()};$('pxrotr').onclick=()=>pxRot(3);$('pxrotl').onclick=()=>pxRot(1);$('pxfh').onclick=()=>pxFlip('h');$('pxfv').onclick=()=>pxFlip('v');
$('pxcg').onclick=()=>{if(!(S.guides||[]).length)return;pxSnap();S.guides=[];pxDraw()};
$('pxzm').onchange=e=>{const v=e.target.value;if(v==='fit')pxFit();else if(v){PX.v.ps=40*(+v)/100;pxStatus();pxDraw()}e.target.value=''};
$('pxpan').onclick=()=>{$('pxside').classList.toggle('hid');$('pxpan').classList.toggle('on',!$('pxside').classList.contains('hid'));pxSize();pxDraw()};
$('pxlist').onclick=e=>{const t=e.target.closest('[data-ey],[data-lk],[data-tw],[data-l],[data-s]');if(!t)return;
  if(t.dataset.ey){const k=t.dataset.ey;if(k==='im'){if(S.layer)S.layer.vis=S.layer.vis===false}else PX.lv[k]=PX.lv[k]?0:1}
  else if(t.dataset.lk){const k=t.dataset.lk;PX.lk[k]=PX.lk[k]?0:1}
  else if(t.dataset.tw)PX.open=!PX.open;
  else if(t.dataset.s!==undefined){const q=S.rects[+t.dataset.s];if(q&&!PX.lk.sh){PX.ms=e.shiftKey?(PX.ms.includes(q)?PX.ms.filter(z=>z!==q):[...PX.ms,q]):[q];PX.sel=PX.ms[PX.ms.length-1]||null}}
  else if(t.dataset.l){PX.la=t.dataset.l;if(t.dataset.l==='im'&&!(S.layer&&S.layer.src))$('lyf').click()}
  pxFill();pxDraw()};
function lyLoad(f){fileImg(f,1800,.82,src=>{
  const w=Math.max(2,W_()/PX.v.ps*.8);S.layer={src,op:.45,w:Math.round(w*2)/2,x:PX.v.x,z:PX.v.z,rot:0,vis:true};PX.lyS=null;lyFill();pxFill();pxDraw()})}
$('lyim').onclick=()=>$('lyf').click();$('lyf').onchange=e=>{const f=e.target.files[0];e.target.value='';lyLoad(f)};
$('lyo').oninput=e=>{if(S.layer){S.layer.op=(+e.target.value||5)/100;pxDraw()}};
[['lyw','w'],['lyx','x'],['lyz','z'],['lyr','rot']].forEach(([id,k])=>$(id).onchange=e=>{const L=S.layer;if(!L)return;let v=+e.target.value;if(!isFinite(v))v=0;if(k==='w')v=Math.max(.5,v);L[k]=v;lyFill();pxDraw()});
$('lyc').onclick=()=>{if(!S.layer)return;PX.cal=PX.cal?null:[];$('lyc').textContent=PX.cal?'Cliquez le 1er point…':'Calibrer l’échelle (2 clics)'};
$('lyd').onclick=()=>{S.layer=null;PX.lyS=PX.lyI=null;PX.cal=null;lyFill();pxFill();pxDraw()};
function pxRestore(j,cl){const o=JSON.parse(j),av=aretes().E,bas=()=>JSON.stringify((S.rects||[])[0]),b0=bas();S.rects=o.r||[];S.guides=o.g||[];if(o.d)S.door=o.d;if(bas()===b0)suivreCouleurs(av,aretes().E);{const a1=aretes().E;pxPlan();const a2=aretes().E;if(a2.length!==a1.length)suivreCouleurs(a1,a2,cl||[])}S.crosses=o.c||null;S.off=o.o||0;S.slotGap=o.sg||0;
  if(o.w)o.w.forEach(v=>{const k=works.find(z=>z.id===v[3]);if(k){k.wall=v[0];k.a=v[1];k.y=v[2];if(v.length>4){if(v[4])k.pile=v[4];else delete k.pile}}});if(o.t&&o.t.length===texts.length)o.t.forEach((v,i)=>{texts[i].wall=v[0];texts[i].a=v[1];texts[i].y=v[2]});if(o.m){const ids=o.m.map(c=>c.id).join('|');if(ids!==chairs.map(c=>c.id).join('|')||o.m.some((c,i)=>JSON.stringify(c)!==JSON.stringify((({_n,...z})=>z)(chairs[i])))){const pos=o.m.every((c,i)=>{const z=chairs[i];if(!z||z.id!==c.id)return false;const{_n,...a}=z;return JSON.stringify({...a,x:0,z:0,ry:0})===JSON.stringify({...c,x:0,z:0,ry:0})});if(pos)o.m.forEach((c,i)=>{const z=chairs[i];z.x=c.x;z.z=c.z;z.ry=c.ry;try{z._n&&placeChair(z)}catch(e){signale('placement',e)}});else{chairs=JSON.parse(JSON.stringify(o.m));try{if(typeof selC!=='undefined')selC=null}catch(e){signale('sélection',e)}buildChairs()}}}
  PX.sel=null;PX.ms=[];PX.ss=[];pxApply();pxFill();pxDraw()}
$('pxsv').onclick=()=>{saveAs(JSON.stringify({type:'plan2d',v:66,rects:S.rects||[],layer:S.layer||null,guides:S.guides||[],door:S.door||null,slotGap:S.slotGap||0,off:S.off||0,crosses:S.crosses||null}),'plan','Plan 2D')};
$('pxop').onclick=()=>$('pxjf').click();
$('pxjf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text()),R=Array.isArray(j)?j:j.rects;if(!Array.isArray(R))throw 0;pxSnap();
    if(!Array.isArray(j)&&j.layer&&j.layer.src){const l=j.layer;S.layer={src:String(l.src),op:+l.op||.45,w:Math.max(.5,+l.w||20),x:+l.x||0,z:+l.z||0,rot:+l.rot||0,vis:l.vis!==false};PX.lyS=null}
    if(!Array.isArray(j)&&Array.isArray(j.guides))S.guides=j.guides.filter(g=>g&&(g.o==='v'||g.o==='h')&&isFinite(+g.v)).map(g=>({o:g.o,v:+g.v}));
    S.rects=R.map(q=>{const o={x:+q.x||0,z:+q.z||0,w:Math.max(.01,+q.w||1),d:Math.max(.01,+q.d||1),t:(PT[q.t]!==undefined||q.t==='poly')?q.t:'rect',th:+q.th||.3,r:(q.r|0)%4};
      if(o.t==='poly'){if(Array.isArray(q.P)&&q.P.length>=3)o.P=q.P.map(p=>[+p[0]||0,+p[1]||0]);else o.t='rect'}if(q.base)o.base=true;if(hexOk(q.fill)){o.fill=hexOk(q.fill);if(q.c3)o.c3=true}return o});
    if(!Array.isArray(j)){if(j.door&&typeof j.door==='object')S.door=j.door;S.slotGap=+j.slotGap||0;S.off=+j.off||0;S.crosses=Array.isArray(j.crosses)?j.crosses:null}
    if(S.rects.some(q=>q.base)||S.solid)S.rm=true;PX.sel=null;PX.ms=[];pxApply();if(redresserPlan())pxApply();pxFill();pxFit()}catch(_){notify('Fichier de plan invalide.')}};
$('pxok').onclick=()=>$('plx').hidden=true;
function pxEnter(){if(S.rm&&S.rects&&S.rects.length&&(S.solid||S.rects[0].base))return;
  pxCapOrig();S.rects=[];
  if(S.solid)HL().forEach(h=>S.rects.push(newPoly(h)));
  else{const b=newPoly(PL());b.base=true;S.rects.push(b);HL().forEach(h=>S.rects.push(newPoly(h)));S.door=S.door||{e:0,a:0,w:3.5,c:'#d2d5da'}}
  S.rm=true;PX.lv.or=0;PX.enter=1}
const echelleFormes=k=>S.rects.forEach(q=>{q.x*=k;q.z*=k;q.w*=k;q.d*=k;if(q.r1)q.r1*=k});
$('plb').onclick=()=>{S.rects=S.rects||[];if(!S.rm||!S.rects.length)pxEnter();
  /* états anciens (v65 ou plan modifié ailleurs) : on recrée la forme de base d'après la salle 3D actuelle puis on resynchronise */
  if(!S.solid&&!(S.rects[0]&&S.rects[0].base)){const b=newPoly(PL());b.base=true;S.rects.unshift(b);S.door=S.door||{e:0,a:0,w:3.5,c:'#d2d5da'}}
  /* si la largeur de la salle a été changée dans l'app (réglage « largeur du plan »), la forme de base suit */
  if(!S.solid&&S.rects[0]&&S.rects[0].base&&S.plan){const bp=shapePoly(S.rects[0]),xs=bp.map(p=>p[0]),rg=Math.max(...xs)-Math.min(...xs),k=(+S.planW||rg)/(rg||1);
    if(Math.abs(k-1)>.005)echelleFormes(k)}
  try{if(S.rects.length)pxApply()}catch(_){signale('plan 2D',_)}
S.guides=S.guides||[];S.rects.forEach(q=>{q.t=q.t||'rect';q.th=q.th||.3;q.r=q.r|0});$('plx').hidden=false;pxSize();PX.sel=null;PX.ms=[];PX.tool='sel';PX.mode=null;pxFit();pxFill();pxDraw()};
addEventListener('resize',()=>{if(!$('plx').hidden){pxSize();pxDraw()}});
try{new ResizeObserver(()=>{if(!$('plx').hidden){pxSize();pxDraw()}}).observe($('pxcw'))}catch(_){signale('plan 2D',_)}
const TK={o:'door',e:'slot',n:'start',v:'sel',a:'dsel',p:'pen',h:'hand',z:'zoom',m:'rect',w:'wall',l:'circle',y:'L',t:'T',u:'Lr'};
addEventListener('keydown',e=>{if($('plx').hidden)return;if(inField(e)){if(e.key==='Escape')e.target.blur();return}
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(e.key===' '){e.preventDefault();if(!PX.space){PX.space=true;pxCursor()}}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(PX.ss.length&&(PX.tool==='slot'||!PX.ms.length))slotDel(PX.ss);else pxDelete()}
  else if(mod&&(k==='z'||k==='y')){e.preventDefault();(k==='y'||e.shiftKey)?$('pxre').click():$('pxun').click()}
  else if(mod&&k==='a'){e.preventDefault();PX.ms=[...S.rects];PX.sel=PX.ms[PX.ms.length-1]||null;pxFill();pxDraw()}
  else if(mod&&k==='d'){e.preventDefault();pxDup()}
  else if(mod&&k==='0'){e.preventDefault();pxFit()}
  else if(mod&&(k==='='||k==='+')){e.preventDefault();zoomAt(1.25,W_()/2,H_()/2)}
  else if(mod&&k==='-'){e.preventDefault();zoomAt(1/1.25,W_()/2,H_()/2)}
  else if(e.key.startsWith('Arrow')&&PX.ms.length&&orLk(PX.ms)){e.preventDefault();orMsg()}
  else if(e.key.startsWith('Arrow')&&PX.ms.length){e.preventDefault();const s=e.shiftKey?.25:.05,dx=e.key==='ArrowLeft'?-s:e.key==='ArrowRight'?s:0,dz=e.key==='ArrowUp'?s:e.key==='ArrowDown'?-s:0;
    pxSnap();PX.ms.forEach(q=>{q.x=rd2(q.x+dx);q.z=rd2(q.z+dz)});pxApply();pxFill();pxDraw()}
  else if(!mod&&e.shiftKey&&k==='z'){setTool('zoomout')}
  else if(!mod&&TK[k]){setTool(TK[k])}
  else if(e.key==='Escape'){PX.ms=[];PX.sel=null;setTool('sel')}
  e.stopPropagation()},true);
{const lacher=()=>{if(PX.space){PX.space=false;pxCursor()}};addEventListener('keyup',e=>{if(e.key===' ')lacher()},true);addEventListener('blur',lacher)}

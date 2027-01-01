/* ===== Menu du visiteur : plein écran, liste des œuvres, aide, raccourcis clavier, boutons œuvre précédente et suivante ===== */
const fsT=()=>{const d=document,e=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement,rq=e.requestFullscreen||e.webkitRequestFullscreen,ex=d.exitFullscreen||d.webkitExitFullscreen;
  try{if(on){ex&&ex.call(d);return}
    if(rq){const p=rq.call(e);if(p&&p.catch)p.catch(()=>fsAlt());return}}catch(x){signale('visite',x)}
  fsAlt()};
const fsAlt=()=>{let fr=false;try{fr=window.self!==window.top}catch(x){fr=true}
  if(fr){window.open(location.href,'_blank');return}
  const b=document.body.classList.toggle('fsx');
  const t=document.getElementById('tip');t.textContent=b?"Plein écran indisponible sur ce navigateur : interface allégée. Pour masquer la barre Safari : Partager → Sur l'écran d'accueil.":'Interface normale';t.style.display='block';t.style.left='20px';t.style.top='70px';setTimeout(()=>{t.style.display='none'},4500);
  try{window.scrollTo(0,1)}catch(x){signale('visite',x)}};

function fillVL(){const L=$('vll');L.innerHTML='';EXPO.tableaux.filter(k=>k.wall>=0).forEach((k,i)=>{const r=document.createElement('div');r.className='ci';
  r.innerHTML=`<img src="${esc(k.img)}" alt=""><div><b>${i+1}. ${esc(selonLangue(k,'title'))}</b><br><small>${esc(k.h)} x ${esc(k.w)} cm${k.audio?' · 🎧':''}</small></div><span class="go">⌖</span>`;r.onclick=()=>{tour(0);toWork(k);$('vl').hidden=true};L.append(r)})}
const menuAct={fs:fsT,help:()=>{$('hp').hidden=false},/* « Retour » : face au tableau n° 1 (même déplacement que les flèches) ; sans tableau, au centre de la salle */
  back:()=>{tour(0);const k=EXPO.tableaux.find(k=>k.wall>=0);k?toWork(k):g3dCenter()},tour:()=>tour(!tourT),list:()=>{fillVL();$('vl').hidden=false},
  about:()=>{$('ab2t').textContent=S.title||'Exposition';$('ab2p').innerHTML=(S.artist?'<b>'+esc(S.artist)+'</b>'+(S.year?' · '+esc(S.year):'')+'<br>':'')+esc(S.about||'')+'<br><small>'+EXPO.tableaux.filter(k=>k.wall>=0).length+' '+tr('works')+'</small>';$('ab2').hidden=false}};
document.querySelectorAll('#vm [data-a]').forEach(b=>b.onclick=()=>{menuAct[b.dataset.a]();$('vm').hidden=true});
document.querySelectorAll('#vm .lg a').forEach(a=>a.onclick=()=>{choisirLangue(a.dataset.l);etatModifie();if(VISITE.tableau&&!$('card').hidden)showCard(VISITE.tableau)});
$('vmn').onclick=()=>{const m=$('vm'),b=$('vmn').getBoundingClientRect();m.hidden=false;if(b.width){const top=Math.max(8,b.top),right=Math.max(8,innerWidth-b.right);m.style.setProperty('top',top+'px','important');m.style.setProperty('right',right+'px','important')}};$('vmx').onclick=()=>$('vm').hidden=true;$('vfs').onclick=fsT;$('vlx').onclick=()=>$('vl').hidden=true;$('hpx').onclick=()=>$('hp').hidden=true;$('ab2x').onclick=()=>$('ab2').hidden=true;
/* Ctrl, Cmd ou Alt : raccourci du navigateur (Ctrl+F cherche, il ne met pas en plein écran) ; Espace et Entrée sur un bouton : c'est lui qu'on actionne */
addEventListener('keydown',e=>{if(inField(e)||e.ctrlKey||e.metaKey||e.altKey||[' ','Enter'].includes(e.key)&&e.target.closest&&e.target.closest('button,a,summary,[role=button]'))return;const k=e.key.toLowerCase();
  if(k==='f')fsT();else if(k==='k')tour(!tourT);
  else if(e.key===' '){e.preventDefault();if(viserVisible()){const t=$('tip');t.textContent=selonLangue(focusW,'title')+(LANG==='en'?' – Enter':' – Entrée');t.style.display='block';t.style.left='45%';t.style.top='62%';setTimeout(()=>t.style.display='none',2500)}}
  else if(e.key==='Enter'&&focusW&&EDITION.mode==='visit')showCard(focusW);
  else if(e.key==='Escape')[$('vm'),$('vl'),$('hp'),$('ab2'),$('card')].forEach(x=>x.hidden=true)});
/* la cible : au centre de la salle (g3dCenter, dans ui/plan2d/onglets.js) */
$('ctr').onclick=()=>g3dCenter();
function updNav(){const n=document.getElementById('wnav');if(!n)return;const L=EXPO.tableaux.filter(k=>k.wall>=0);n.style.display=(L.length&&EDITION.mode==='visit')?'flex':'none';
  const w=L.includes(VISITE.tableau)?VISITE.tableau:null,ok=!!w&&/^https?:\/\//i.test(w.url||'');$('wl').hidden=!ok;$('wa').hidden=!(w&&w.audio);suivreSon()}
$('wp').onclick=()=>stepW(-1);$('wn').onclick=()=>stepW(1);
$('wlb').onclick=()=>{if(VISITE.tableau&&/^https?:\/\//i.test(VISITE.tableau.url||''))window.open(VISITE.tableau.url,'_blank','noopener')};
$('fs').onclick=fsT;
/* les boutons suivent l’œuvre regardée et les œuvres accrochées ; exposition changée : la liste se ferme */
APRES.oeuvres.push(updNav);APRES.regard.push(k=>{updNav();if(!k)$('vl').hidden=true});updNav();
setTimeout(()=>{try{updNav()}catch(e){signale('visite',e)}},600);addEventListener('resize',()=>{try{updNav()}catch(e){signale('visite',e)}});

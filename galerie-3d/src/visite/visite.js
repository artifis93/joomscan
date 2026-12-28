function fillCat(){const L=$('clist');if(!L)return;L.innerHTML='';const sl=SL();
  works.forEach(k=>{const r=document.createElement('div');r.className='ci'+(k.id===sel?' on':'');r.draggable=true;r.ondragstart=e=>e.dataTransfer.setData('text/plain',k.id);
    r.innerHTML=`<img src="${esc(k.img)}" alt=""><div><b>${esc(k.title||'Sans titre')}</b><br><small>${esc(k.h)} x ${esc(k.w)} x ${esc(k.t||2)} cm (h x l x p)</small><br><small>${k.wall<0?'Dans le catalogue':'N° d’ordre '+ON(k)}</small></div>`+'<span>'+(k.wall<0?'<button>Accrocher</button>':'')+'<button class="del" title="Supprimer du catalogue">✕</button></span>';
    r.onclick=e=>{if(e.target.classList.contains('del')){oterOeuvre(k);return}if(e.target.tagName==='BUTTON'){const f=sl.find(z=>!works.some(w=>slotMatch(z,w)));if(f){k.wall=f.wall;k.a=f.a;k.y=f.y}if(!f||hits(k,k.wall,k.a,k.y))placeFree(k);buildWorks();return}select(k)};L.append(r)})}
$('cadd').onclick=()=>{pend=null;$('f').click()};
$('c').ondragover=e=>e.preventDefault();
$('c').ondrop=e=>{e.preventDefault();const k=works.find(w=>w.id===e.dataTransfer.getData('text/plain'));if(!k)return;
  const r=$('c').getBoundingClientRect(),p=scene.pick(e.clientX-r.left,e.clientY-r.top),q=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(q){delete k.pile;k.wall=-1;if(!poserPres(k,q.wall,q.a,q.y)&&k.wall>=0)notify('Pas assez de place à cet endroit : le tableau est posé '+(k.wall===q.wall?'juste à côté.':'sur un autre mur.'));buildWorks();syncPanel()}};
$('e_u').onclick=()=>{const k=works.find(w=>w.id===sel);if(!k)return;k.wall=-1;sel=null;buildWorks();syncPanel()};

const PD={f:0,b:0,l:0,r:0};
document.querySelectorAll('#pad [data-p]').forEach(b=>{const k=b.dataset.p;b.onpointerdown=e=>{PD[k]=1;goal=null;e.preventDefault()};['pointerup','pointerleave','pointercancel'].forEach(t=>b['on'+t]=()=>PD[k]=0)});
scene.onBeforeRenderObservable.add(()=>{if(PD.l)cam.rotation.y-=.008;if(PD.r)cam.rotation.y+=.008;
  if(PD.f||PD.b){const d=cam.getDirection(V(0,0,1));d.y=0;d.normalize();cam.cameraDirection.addInPlace(d.scale(PD.f?.0022:-.0022))}});
document.querySelectorAll('#tb [data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;T[k]=T[k]?0:1;b.setAttribute('aria-pressed',!!T[k]);if(k==='hide')buildCrosses();if(k==='rulers')$('rul').hidden=!T[k]});
var TWs=0;/* v141 : compteur de déplacements vers un tableau */
let LANG='fr',tourT=null,tourI=0,focusW=null,goalYaw=null,lastOK=null;const KR={q:0,e:0};
const TXT={fr:{fs:'Accédez au Plein Écran',help:'Aide',back:'Retour',tour:'Démarrer la visite guidée',stop:'Arrêter la visite guidée',list:'Liste des œuvres',about:'À propos de l’Exposition',how:'Comment ?',
 h1:'<b>cliquer et déplacer la souris</b> pour tourner la caméra',h2:'Utilisez les <b>touches fléchées</b> ou les <b>boutons à l’écran</b> pour naviguer',h3:'<b>cliquez sur l’œuvre</b> ou sur le sol pour vous rendre directement à cet endroit',
 h4:'<b>pincez / écartez deux doigts</b> pour zoomer · <b>un doigt</b> pour tourner · touchez le sol ou une œuvre pour y aller',
 kb:'Raccourcis de navigation au clavier',k1:'Naviguez avec les touches fléchées ou WASD + QE',k2:'Sélectionnez les menus et les éléments d’interface',k3:'Sélectionnez une œuvre visible en 3D',k4:'Affichez les détails de l’œuvre sélectionnée',k5:'Démarrer/arrêter la visite guidée',k6:'Basculer en plein écran',works:'œuvre(s)',prix:'Prix',part:'Collection particulière',site:'Voir sur le site',info:'Demander des informations',sujet:'Demande d’information',msg:'Bonjour,\n\nJe souhaite recevoir des informations sur cette œuvre :',dim:'h x l'},
 en:{fs:'Enter fullscreen',help:'Help',back:'Back to start',tour:'Start guided tour',stop:'Stop guided tour',list:'List of works',about:'About the Exhibition',how:'How to?',
 h1:'<b>click and drag the mouse</b> to turn the camera',h2:'Use the <b>arrow keys</b> or the <b>on-screen buttons</b> to navigate',h3:'<b>click on an artwork</b> or on the floor to go straight there',
 h4:'<b>pinch / spread two fingers</b> to zoom · <b>one finger</b> to look around · tap the floor or an artwork to go there',
 kb:'Keyboard navigation shortcuts',k1:'Navigate with the arrow keys or WASD + QE',k2:'Select menus and interface elements',k3:'Select an artwork visible in 3D',k4:'Show details of the selected artwork',k5:'Start/stop the guided tour',k6:'Toggle fullscreen',works:'work(s)',prix:'Price',part:'Private collection',site:'View on the website',info:'Request information',sujet:'Information request',msg:'Hello,\n\nI would like some information about this work:',dim:'h x w'},
 de:{fs:'Vollbild',help:'Hilfe',back:'Zurück',tour:'Geführte Tour starten',stop:'Tour beenden',list:'Werkliste',about:'Über die Ausstellung',how:'Wie?',
 h1:'<b>Maus klicken und ziehen</b>, um die Kamera zu drehen',h2:'Mit den <b>Pfeiltasten</b> oder den <b>Bildschirmtasten</b> navigieren',h3:'<b>Klicken Sie auf ein Werk</b> oder auf den Boden, um direkt dorthin zu gehen',
 h4:'<b>Zwei Finger zusammenziehen / spreizen</b> zum Zoomen · <b>ein Finger</b> zum Umsehen · Boden oder Werk antippen, um dorthin zu gehen',
 kb:'Tastenkürzel für die Navigation',k1:'Navigieren mit den Pfeiltasten oder WASD + QE',k2:'Menüs und Bedienelemente auswählen',k3:'Ein sichtbares Werk auswählen',k4:'Details des ausgewählten Werks anzeigen',k5:'Geführte Tour starten/beenden',k6:'Vollbild umschalten',works:'Werk(e)',prix:'Preis',part:'Privatsammlung',site:'Auf der Website ansehen',info:'Informationen anfragen',sujet:'Informationsanfrage',msg:'Guten Tag,\n\nich möchte gern Informationen zu diesem Werk erhalten:',dim:'H x B'},
 es:{fs:'Pantalla completa',help:'Ayuda',back:'Volver',tour:'Iniciar la visita guiada',stop:'Detener la visita',list:'Lista de obras',about:'Acerca de la exposición',how:'¿Cómo?',
 h1:'<b>haga clic y arrastre el ratón</b> para girar la cámara',h2:'Use las <b>teclas de flecha</b> o los <b>botones en pantalla</b> para desplazarse',h3:'<b>haga clic en una obra</b> o en el suelo para ir directamente allí',
 h4:'<b>junte / separe dos dedos</b> para hacer zoom · <b>un dedo</b> para mirar alrededor · toque el suelo o una obra para ir allí',
 kb:'Atajos de teclado',k1:'Desplácese con las teclas de flecha o WASD + QE',k2:'Seleccione los menús y elementos de la interfaz',k3:'Seleccione una obra visible',k4:'Muestre los detalles de la obra seleccionada',k5:'Iniciar/detener la visita guiada',k6:'Pantalla completa',works:'obra(s)',prix:'Precio',part:'Colección particular',site:'Ver en el sitio web',info:'Pedir información',sujet:'Solicitud de información',msg:'Hola:\n\nMe gustaría recibir información sobre esta obra:',dim:'al. x an.'}};
const tr=k=>(TXT[LANG]&&TXT[LANG][k])||TXT.en[k];
/* infobulles et noms lus aux personnes malvoyantes : en, de, es (le français est dans la page) */
const LIBELLES={'Menu':['Menu','Menü','Menú'],'Fermer':['Close','Schließen','Cerrar'],'Aller au centre de la pièce':['Go to the centre of the room','Zur Raummitte gehen','Ir al centro de la sala'],'Recentrer':['Recentre','Zentrieren','Recentrar'],'Recentrer la caméra':['Recentre the camera','Kamera zentrieren','Recentrar la cámara'],
 'Œuvre précédente':['Previous work','Vorheriges Werk','Obra anterior'],'Œuvre suivante':['Next work','Nächstes Werk','Obra siguiente'],'Avancer':['Move forward','Vorwärts','Avanzar'],'Reculer':['Move back','Rückwärts','Retroceder'],'Tourner à gauche':['Turn left','Nach links drehen','Girar a la izquierda'],'Tourner à droite':['Turn right','Nach rechts drehen','Girar a la derecha']},LBO=[];
function applyLibelles(){if(!LBO.length)document.querySelectorAll('[title],[aria-label]').forEach(e=>['title','aria-label'].forEach(a=>{const f=e.getAttribute(a);if(LIBELLES[f])LBO.push([e,a,f])}));
  const i=['en','de','es'].indexOf(LANG);LBO.forEach(([e,a,f])=>e.setAttribute(a,i<0?f:LIBELLES[f][i]));document.documentElement.lang=LANG}
function applyLang(){applyLibelles();document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=tr(el.dataset.i));$('vm').querySelector('[data-a=tour] span').textContent=tr(tourT?'stop':'tour');
  document.querySelectorAll('#vm .lg a').forEach(a=>{a.classList.toggle('on',a.dataset.l===LANG)})}
const solidHit=(x,z)=>GE.H.some(p=>{let c=false,m=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return c||m<.3});
const dansPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const inRoom=(x,z)=>{if(!dansPoly(GE.pts,x,z))return false;if(S.solid)return !solidHit(x,z);
  /* v142 : à l'intérieur d'une colonne / d'un volume = hors salle ; la marge de 22 cm devant un mur ne vaut que près du mur (et non sur toute la bande derrière lui) */
  const hl=GE.__hl||(GE.__hl=HL());for(const q of hl)if(dansPoly(q,x,z))return false;
  return GE.E.every(e=>{if(e.len<1e-4)return true;/* mur sans longueur d'un ancien fichier : il n'a pas de direction, il ne barre rien */const dn=(x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1],da=(x-e.m[0])*e.d[0]+(z-e.m[1])*e.d[1];if(e.op&&Math.abs(da-e.op.a)<e.op.w/2)return true;return !(Math.abs(da)<=e.len/2+.2&&dn<.22&&dn>-.6)})};
scene.onBeforeRenderObservable.add(()=>{const x=cam.position.x,z=cam.position.z;
  if(inRoom(x,z))lastOK={x,z};else if(lastOK){cam.position.x=lastOK.x;cam.position.z=lastOK.z;cam.cameraDirection.scaleInPlace(0);goal=null}else spawn();
  if(KR.q)cam.rotation.y-=.025;if(KR.e)cam.rotation.y+=.025;
  if(goalYaw!==null){let d=goalYaw-cam.rotation.y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cam.rotation.y+=d*.08;if(Math.abs(d)<.01)goalYaw=null}});
/* Cadrage : la caméra se place face au mur, à la distance où l'œuvre (ou le groupe d'œuvres voisines, à moins de 3 m sur le même mur, s'il tient) remplit ~94 % de l'écran ; le regard reste horizontal (image droite) et la hauteur des yeux s'ajuste au centre de l'œuvre */
/* un autre tableau : l'étiquette et la fiche du précédent ne restent pas à l'écran, et une fiche sur le point de s'ouvrir (toucher) est annulée */
function toWork(k,cl){clearTimeout(LT.ct);cacherEtiquette();$('card').hidden=true;TWs++;curW=focusW=k;SETTLE=1;updNav();const E=GE.E[k.wall%GE.E.length],n=E.n,asp=eng.getAspectRatio(cam)||1.6,T=1.0926,mg=cl?.985:(DEV==='phone'?.72:.94);
  const ext=q=>{const sh=!!q.cont,hw=(sh?q.w:q.w+2*((q.m||0)+(q.f||0)))/200,hh=(sh?q.h:q.h+2*((q.m||0)+(q.f||0)))/200;return {a0:q.a-hw,a1:q.a+hw,y0:q.y-hh,y1:q.y+hh}};
  const fit=L=>{const e=L.map(ext),A0=Math.min(...e.map(o=>o.a0)),A1=Math.max(...e.map(o=>o.a1)),Y0=Math.min(...e.map(o=>o.y0)),Y1=Math.max(...e.map(o=>o.y1));return {a:(A0+A1)/2,cy:(Y0+Y1)/2,W:A1-A0,H:Y1-Y0,d:Math.max((Y1-Y0)/(mg*T),(A1-A0)/(mg*T*asp))}};
  const one=true;/* v73 : toujours un seul tableau, centré (plus de regroupement des œuvres voisines) */let f=(k.video||one)?fit([k]):fit(works.filter(q=>q.wall===k.wall&&Math.abs(q.a-k.a)<3));if(f.d>6)f=fit([k]);if(k.video){f.d*=1.18;f.cy=k.y-.1}
  let d=Math.max(.8,Math.min(7,f.d)),x,z;const [px,,pz]=pos(k.wall,f.a,1.5);do{x=px+n[0]*d;z=pz+n[1]*d;d-=.3}while(!inRoom(x,z)&&d>.5);
  goal={x,z};curFrame={x,z};goalYaw=Math.atan2(-n[0],-n[1]);
  /* si la pièce empêche de reculer assez, on élargit le champ de vision pour que l'œuvre tienne entière à l'écran */
  try{const du=d+.3,nt=Math.max(f.H/(2*mg*du),f.W/(2*mg*du*asp));FOVB=(DEV!=='desktop'&&isFinite(nt))?Math.max(1,Math.min(1.45,2*Math.atan(nt))):1;if(!PIN.on)FOVT=FOVB}catch(_){FOVB=1}const vy=isFinite(f.cy)?Math.max(1,Math.min(2.2,f.cy)):1.5,dd=Math.hypot(x-px,z-pz)||1;viewY=vy;viewPitch=isFinite(f.cy)?-Math.atan2(f.cy-vy,dd):0}
/* v70 : la visite guidée attend que la caméra soit arrivée devant l'œuvre, puis laisse 4 s pour la regarder */
function tour(on){visite(on);etapes('visite')}
/* autre exposition ouverte : la visite guidée s'arrête et plus rien ne reste du tableau regardé dans l'ancienne */
function oublierTableau(){if(tourT)tour(0);goal=null;goalYaw=null;curW=focusW=null;cacherEtiquette();$('card').hidden=true;$('vl').hidden=true}
/* la liste est relue à chaque étape : un tableau décroché ou supprimé entre-temps n'est plus visité */
function visite(on){clearTimeout(tourT);clearInterval(tourT);tourT=null;const accroches=()=>works.filter(k=>k.wall>=0);
  if(on&&accroches().length){tourI=0;const step=()=>{const L=accroches();if(!L.length){tour(0);return}toWork(L[tourI%L.length]);const t0=performance.now(),wait=()=>{if((goal||goalYaw!==null)&&performance.now()-t0<8000){tourT=setTimeout(wait,200);return}tourT=setTimeout(()=>{tourI++;step()},4000)};tourT=setTimeout(wait,300)};step()}applyLang()}
const fsT=()=>{const d=document,e=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement,rq=e.requestFullscreen||e.webkitRequestFullscreen,ex=d.exitFullscreen||d.webkitExitFullscreen;
  try{if(on){ex&&ex.call(d);return}
    if(rq){const p=rq.call(e);if(p&&p.catch)p.catch(()=>fsAlt());return}}catch(x){signale('visite',x)}
  fsAlt()};
const fsAlt=()=>{let fr=false;try{fr=window.self!==window.top}catch(x){fr=true}
  if(fr){window.open(location.href,'_blank');return}
  const b=document.body.classList.toggle('fsx');
  const t=document.getElementById('tip');t.textContent=b?"Plein écran indisponible sur ce navigateur : interface allégée. Pour masquer la barre Safari : Partager → Sur l'écran d'accueil.":'Interface normale';t.style.display='block';t.style.left='20px';t.style.top='70px';setTimeout(()=>{t.style.display='none'},4500);
  try{window.scrollTo(0,1)}catch(x){signale('visite',x)}};
/* fiche ouverte : la visite guidée s'arrête, sinon elle passait au tableau suivant derrière la fiche */
function showCard(w){if(tourT)tour(0);cacherEtiquette();curW=w;updNav();$('ci').src=w.img;$('ca').textContent=w.artist||'';$('ca').hidden=!w.artist;$('ct').innerHTML='<b>'+esc(w.title||'')+(w.title&&w.year?',':'')+'</b>'+(w.year?' '+esc(w.year):'');
  /* technique, puis dimensions et lieu ; dimensions du tableau accroché si la technique n'en donne pas */
  const T=lignesTechnique(w.medium).map(t=>esc(t).replace(DIMENSIONS,'<b>$&</b>'));if(!DIMENSIONS.test(w.medium||''))T.push('<b>'+esc(w.h)+' x '+esc(w.w)+' cm</b> ('+tr('dim')+')');
  const bloc=(c,h)=>'<span class="'+c+'">'+h+'</span>',P=prixTexte(w.price);
  $('cm').innerHTML=bloc('cl',T.map(t=>'– '+t).join('<br>'))+(w.desc||'').split(/\n{2,}/).filter(t=>t.trim()).map(t=>bloc('cl cj',rich(t.trim()))).join('')+(P?bloc('cl',estParticuliere(w.price)?'<b>'+esc(P)+'</b>':'<b>'+esc(tr('prix')+(LANG==='fr'?' :':':'))+'</b> '+esc(P)):'');
  const u=$('cu'),q=$('cq'),A=contact(),ok=/^https?:\/\//i.test(w.url||'');u.hidden=!ok;if(ok){u.href=w.url;u.title=w.url;u.textContent=tr('site')}
  /* le message s'ouvre dans la messagerie du visiteur, nom du tableau écrit dans l'objet. Limite : sans messagerie réglée sur l'appareil, rien ne s'ouvre ; l'adresse reste donc écrite dessous */
  q.hidden=$('cqa').hidden=!A;if(A){const nom=lireNom(w)||tr('works');q.textContent=tr('info');q.href='mailto:'+encodeURIComponent(A).replace(/%40/g,'@')+'?subject='+encodeURIComponent(tr('sujet')+' : '+nom)+'&body='+encodeURIComponent([tr('msg'),'',nom,...lignesTechnique(w.medium),ok?w.url:''].join('\n').trim()+'\n\n');$('cqa').textContent=A}$('card').hidden=false}
/* adresse qui reçoit les demandes d'information : onglet Expo ; sinon celle écrite dans la page (<meta name="g3d-contact">) */
function contact(){const a=String(S.contact??document.querySelector('meta[name=g3d-contact]')?.content??'').trim();return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(a)?a:''}
$('card').onclick=e=>{if(e.target.id==='card')$('card').hidden=true};
function fillVL(){const L=$('vll');L.innerHTML='';works.filter(k=>k.wall>=0).forEach((k,i)=>{const r=document.createElement('div');r.className='ci';
  r.innerHTML=`<img src="${esc(k.img)}" alt=""><div><b>${i+1}. ${esc(k.title||'')}</b><br><small>${esc(k.h)} x ${esc(k.w)} cm</small></div><span class="go">⌖</span>`;r.onclick=()=>{tour(0);toWork(k);$('vl').hidden=true};L.append(r)})}
function pickVisible(){const f=cam.getDirection(V(0,0,1));let best=null,bd=.75;works.forEach(k=>{if(k.wall<0)return;const [px,py,pz]=pos(k.wall,k.a,k.y),d=V(px-cam.position.x,py-cam.position.y,pz-cam.position.z),L=d.length();
  if(L>9)return;const c=BABYLON.Vector3.Dot(d.scale(1/L),f);if(c>bd){bd=c;best=k}});return best}
const menuAct={fs:fsT,help:()=>{$('hp').hidden=false},/* « Retour » : face au tableau n° 1 (même déplacement que les flèches) ; sans tableau, au centre de la salle */
  back:()=>{tour(0);const k=works.find(k=>k.wall>=0);k?toWork(k):g3dCenter()},tour:()=>tour(!tourT),list:()=>{fillVL();$('vl').hidden=false},
  about:()=>{$('ab2t').textContent=S.title||'Exposition';$('ab2p').innerHTML=(S.artist?'<b>'+esc(S.artist)+'</b>'+(S.year?' · '+esc(S.year):'')+'<br>':'')+esc(S.about||'')+'<br><small>'+works.filter(k=>k.wall>=0).length+' '+tr('works')+'</small>';$('ab2').hidden=false}};
document.querySelectorAll('#vm [data-a]').forEach(b=>b.onclick=()=>{menuAct[b.dataset.a]();$('vm').hidden=true});
document.querySelectorAll('#vm .lg a').forEach(a=>a.onclick=()=>{LANG=a.dataset.l;applyLang();etatModifie();if(curW&&!$('card').hidden)showCard(curW)});
$('vmn').onclick=()=>{const m=$('vm'),b=$('vmn').getBoundingClientRect();m.hidden=false;if(b.width){const top=Math.max(8,b.top),right=Math.max(8,innerWidth-b.right);m.style.setProperty('top',top+'px','important');m.style.setProperty('right',right+'px','important')}};$('vmx').onclick=()=>$('vm').hidden=true;$('vfs').onclick=fsT;$('vlx').onclick=()=>$('vl').hidden=true;$('hpx').onclick=()=>$('hp').hidden=true;$('ab2x').onclick=()=>$('ab2').hidden=true;
$('pt').oninput=e=>{S.title=e.target.value;updTitle()};$('pa').oninput=e=>{S.about=e.target.value;etatModifie()};$('pn').oninput=e=>{S.artist=e.target.value;updTitle()};$('py').oninput=e=>{S.year=e.target.value;updTitle()};$('pe').oninput=e=>{S.contact=e.target.value.trim();etatModifie()};
/* Ctrl, Cmd ou Alt : raccourci du navigateur (Ctrl+F cherche, il ne met pas en plein écran) ; Espace et Entrée sur un bouton : c'est lui qu'on actionne */
addEventListener('keydown',e=>{if(inField(e)||e.ctrlKey||e.metaKey||e.altKey||[' ','Enter'].includes(e.key)&&e.target.closest&&e.target.closest('button,a,summary,[role=button]'))return;const k=e.key.toLowerCase();
  if(k==='q'||k==='e')KR[k]=1;else if(k==='f')fsT();else if(k==='k')tour(!tourT);
  else if(e.key===' '){e.preventDefault();focusW=pickVisible();if(focusW){const t=$('tip');t.textContent=focusW.title+' – Entrée';t.style.display='block';t.style.left='45%';t.style.top='62%';setTimeout(()=>t.style.display='none',2500)}}
  else if(e.key==='Enter'&&focusW&&mode==='visit')showCard(focusW);
  else if(e.key==='Escape')[$('vm'),$('vl'),$('hp'),$('ab2'),$('card')].forEach(x=>x.hidden=true)});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='q'||k==='e')KR[k]=0});
/* fenêtre quittée touche enfoncée : le relâchement n'arrive jamais, la vue tournait sans fin */
addEventListener('blur',()=>{KR.q=KR.e=0});
applyLang();
/* Retour au centre, plan de situation, caméra vers une surface */
function centerPoint(){const p=GE.pts,xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),c1={x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2},c2={x:p.reduce((a,q)=>a+q[0],0)/p.length,z:p.reduce((a,q)=>a+q[1],0)/p.length};
  return inRoom(c1.x,c1.z)?c1:inRoom(c2.x,c2.z)?c2:{x:cam.position.x,z:cam.position.z}}
const freeNear=(x,z)=>{for(let r=0;r<=8;r+=.5)for(let k=0;k<(r?16:1);k++){const a=k/16*2*Math.PI,px=x+r*Math.cos(a),pz=z+r*Math.sin(a);if(inRoom(px,pz))return {x:px,z:pz}}return null};
const jumpTo=(x,z)=>{const p=freeNear(x,z);if(!p)return;cam.position.x=p.x;cam.position.z=p.z;cam.cameraDirection.scaleInPlace(0);lastOK={x:p.x,z:p.z};goal=null;goalYaw=null;viewY=1.7};
/* la cible : au centre de la salle (g3dCenter, dans plan2d/onglets.js) */
$('ctr').onclick=()=>g3dCenter();
function updNav(){const n=document.getElementById('wnav');if(!n)return;const L=works.filter(k=>k.wall>=0);n.style.display=(L.length&&mode==='visit')?'flex':'none';
  const w=L.includes(curW)?curW:null,ok=!!w&&/^https?:\/\//i.test(w.url||'');$('wl').hidden=!ok;$('wlt').textContent=ok?w.url:''}
const stepW=d=>{const L=works.filter(k=>k.wall>=0);if(!L.length)return;let i=L.indexOf(curW);i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;tour(0);toWork(L[i])};
$('wp').onclick=()=>stepW(-1);$('wn').onclick=()=>stepW(1);
$('wlb').onclick=()=>{if(curW&&/^https?:\/\//i.test(curW.url||''))window.open(curW.url,'_blank','noopener')};
scene.onBeforeRenderObservable.add(()=>{cam.rotation.x+=(viewPitch-cam.rotation.x)*.12;cam.position.y+=(viewY-cam.position.y)*.12;yeux=cam.position.y;/* le volume reste entre le sol et 1,70 m, même quand les yeux montent ou descendent vers une œuvre */cam.ellipsoidOffset.y=1.7-yeux});
/* heurter un mur arrête ou fait longer le mur, sans jamais changer la hauteur des yeux */
let yeux=cam.position.y;cam.onCollide=()=>{cam.position.y=yeux};
const selRing=BABYLON.MeshBuilder.CreateDisc('ring',{radius:.5,tessellation:48},scene);selRing.rotation.x=Math.PI/2;selRing.isPickable=false;selRing.setEnabled(false);
{const m=new BABYLON.StandardMaterial('rg',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.16,.24,.61);m.diffuseColor=BABYLON.Color3.Black();m.alpha=.35;m.backFaceCulling=false;m.zOffset=-6;selRing.material=m}
scene.onBeforeRenderObservable.add(()=>{const on=mode==='edit'&&selC;selRing.setEnabled(!!on);if(on)selRing.position.set(selC.x,.012,selC.z)});
function faceSurface(k){if(k==='f'){goal=centerPoint();return}const E=GE.E;let e,a=0;if(k==='d'){e=E[Math.min(S.door.e,E.length-1)];a=Math.max(-(e.len/2-1.2),Math.min(e.len/2-1.2,S.door.a))}else e=E[+k];if(!e)return;
  let d=Math.min(3.2,Math.max(1.5,e.len*.35)),x,z;do{x=e.m[0]+e.d[0]*a+e.n[0]*d;z=e.m[1]+e.d[1]*a+e.n[1]*d;d-=.3}while(!inRoom(x,z)&&d>.4);goal={x,z};goalYaw=Math.atan2(-e.n[0],-e.n[1])}
function ortho(p){const n=p.length,q=[p[0].slice()];for(let i=1;i<n;i++){const a=p[i-1],b=p[i];q.push(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?[b[0],q[i-1][1]]:[q[i-1][0],b[1]])}
  const a=p[n-1],b=p[0];if(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]))q[n-1][1]=q[0][1];else q[n-1][0]=q[0][0];
  const r=q.filter((c,i)=>{const pr=q[(i+n-1)%n],nx=q[(i+1)%n];return !((pr[0]===c[0]&&c[0]===nx[0])||(pr[1]===c[1]&&c[1]===nx[1]))&&(c[0]!==pr[0]||c[1]!==pr[1])});return r.length>=3?r:p}
const mmc=$('mm').getContext('2d');let mmT=0;
function mmMap(){const xs=GE.pts.map(p=>p[0]),zs=GE.pts.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),bw=Math.max(...xs)-x0||1,bh=Math.max(...zs)-z0||1,sc=Math.min(184/bw,134/bh),ox=8+(184-bw*sc)/2,oy=8+(134-bh*sc)/2;
  return {X:x=>ox+(x-x0)*sc,Z:z=>150-oy-(z-z0)*sc,sc,x0,z0,ox,oy}}
scene.onAfterRenderObservable.add(()=>{const t=performance.now();if(t-mmT<100)return;mmT=t;const M=mmMap(),c=mmc;c.clearRect(0,0,200,150);c.fillStyle='rgba(255,255,255,.92)';c.fillRect(0,0,200,150);
  /* v132 : plan de navigation = toutes les structures 3D en plan simplifié (murs épais, ouverture, fenêtres, colonnes et volumes, socles, mobilier) */
  const poly=(p,close=true)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](M.X(q[0]),M.Z(q[1])));if(close)c.closePath()},WC='#3a3d42',WT=Math.max(2,.2*M.sc);
  const rr=(x,z,w,d,ry)=>{const C=Math.cos(ry||0),Sn=Math.sin(ry||0);return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*C+b*Sn,z-a*Sn+b*C])};
  c.save();c.lineJoin='miter';c.miterLimit=6;
  if(S.solid&&S.plan){poly(GE.pts);c.fillStyle='#eef0f2';c.fill()}
  else{poly(GE.pts);c.strokeStyle=WC;c.lineWidth=WT*2;c.stroke();
    if(GE.gap){const g=GE.gap,e=g.e,P=t=>[e.m[0]+e.d[0]*t,e.m[1]+e.d[1]*t];c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=WT*2+3;poly([P(g.a-g.W/2),P(g.a+g.W/2)],false);c.stroke()}
    poly(GE.pts);c.fillStyle='#eef0f2';c.fill()}
  /* v133 : toutes les formes construites (colonnes, cloisons, volumes ajoutés dans la salle ou formes pleines) d'après les murs réellement bâtis en 3D */
  {const LO={};GE.E.forEach(e=>{if(e.ol)return;(LO[e.o]=LO[e.o]||[]).push([e.m[0]-e.d[0]*e.len/2,e.m[1]-e.d[1]*e.len/2])});Object.values(LO).forEach(p=>{if(p.length<2)return;poly(p);c.fillStyle=WC;c.fill();c.strokeStyle=WC;c.lineWidth=1;c.stroke()})}
  (GE.WIN||[]).forEach(w=>{const e=GE.E[w.wall];if(!e)return;const P=t=>[e.m[0]+e.d[0]*t-e.n[0]*.1,e.m[1]+e.d[1]*t-e.n[1]*.1];c.lineCap='butt';c.strokeStyle='#8fcbef';c.lineWidth=Math.max(2,WT*.7);poly([P(w.a-w.hw),P(w.a+w.hw)],false);c.stroke()});
  blocks.forEach(b=>{poly(rr(b.x,b.z,b.w/100,b.d/100,b.ry));c.fillStyle='#a9adb3';c.fill();c.strokeStyle='#6b6f75';c.lineWidth=1;c.stroke()});
  chairs.forEach(k=>{/* v186 : couleur de la famille du meuble (comme dans le plan 2D) */const _F=window.pxFurnCol?pxFurnCol(k):'#b98a6e',_S=window.pxFurnShade;c.fillStyle=_F;c.strokeStyle=_S?(_S.lum(_F)>.78?'#5c636a':_S.mix(_F,'#000',.45)):'#6e4a38';c.lineWidth=1.2;
    if((k.k==='t'&&k.sh==='round')||k.k==='tr'){const _r=k.k==='tr'?((RZK&&RZK.tr?RZD(k)[0]:.8)/2):(k.tw||.8)/2;c.beginPath();c.arc(M.X(k.x),M.Z(k.z),Math.max(2,_r*M.sc),0,7);c.fill();c.stroke();return}
    const _rz=RZK&&RZK[k.k]?RZD(k):null,w=_rz?_rz[0]:k.k==='t'?(k.tw||1.2):k.k==='f'?.72:.5,d=_rz?_rz[1]:k.k==='t'?(k.td||.8):k.k==='f'?.8:.5;poly(rr(k.x,k.z,w,d,k.ry));c.fill();c.stroke()});
  c.restore();
  works.forEach(k=>{if(k.wall<0)return;const [px,,pz]=pos(k.wall,k.a,k.y),n=nO(k.wall);c.fillStyle=k.id===sel?'#2a3d9c':'#c0392b';c.fillRect(M.X(px+n[0]*.1)-3,M.Z(pz+n[1]*.1)-3,6,6)});
  c.save();c.translate(M.X(cam.position.x),M.Z(cam.position.z));c.rotate(cam.rotation.y);c.fillStyle='#1a5fd6';c.beginPath();c.moveTo(0,-9);c.lineTo(6,6);c.lineTo(-6,6);c.closePath();c.fill();c.restore()});
/* v86 : plan de situation : glisser = déplacer la caméra, molette = tourner le regard, clic = s'y rendre */
const MMD={p:null,drag:0};
{const mm=$('mm'),TC="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke-linecap='round'><circle cx='12' cy='12' r='7' stroke='%23fff' stroke-width='4'/><path d='M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4' stroke='%23fff' stroke-width='4'/><circle cx='12' cy='12' r='7' stroke='%231a5fd6' stroke-width='2'/><circle cx='12' cy='12' r='2.2' fill='%231a5fd6'/><path d='M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4' stroke='%231a5fd6' stroke-width='2'/></svg>\") 9 9, crosshair";mm.style.cursor=TC;mm.style.touchAction='none';
 const toW=e=>{const r=mm.getBoundingClientRect(),M=mmMap();return {x:((e.clientX-r.left)*200/r.width-M.ox)/M.sc+M.x0,z:(150-M.oy-(e.clientY-r.top)*150/r.height)/M.sc+M.z0}};
 mm.addEventListener('pointerdown',e=>{MMD.p={id:e.pointerId,x:e.clientX,y:e.clientY,mv:0};MMD.drag=0;try{mm.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}e.preventDefault();e.stopPropagation()});
 mm.addEventListener('pointermove',e=>{const P=MMD.p;if(!P||P.id!==e.pointerId)return;if(!P.mv&&Math.hypot(e.clientX-P.x,e.clientY-P.y)<3)return;P.mv=1;MMD.drag=1;
   /* v134 : la caméra suit le doigt / la souris, et se colle au point libre le plus proche quand on passe sur un mur ou une forme */
   const q=toW(e),p=inRoom(q.x,q.z)?q:(()=>{for(let r=.1;r<=1.6;r+=.1)for(let k=0;k<24;k++){const a=k/24*2*Math.PI,x=q.x+r*Math.cos(a),z=q.z+r*Math.sin(a);if(inRoom(x,z))return {x,z}}return null})();
   if(p){try{tour(0)}catch(e){signale('arrêt de la visite',e)}goal=null;goalYaw=null;cam.position.x=p.x;cam.position.z=p.z;cam.cameraDirection.scaleInPlace(0);lastOK={x:p.x,z:p.z}}mmT=0});
 ['pointerup','pointercancel'].forEach(t=>mm.addEventListener(t,e=>{if(MMD.p&&MMD.p.id===e.pointerId)MMD.p=null}));
 mm.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();goalYaw=null;cam.rotation.y+=(e.deltaY||e.deltaX)*.004;mmT=0},{passive:false})}
$('mm').onclick=e=>{if(MMD.drag){MMD.drag=0;return}const r=$('mm').getBoundingClientRect(),M=mmMap(),x=((e.clientX-r.left)*200/r.width-M.ox)/M.sc+M.x0,z=(150-M.oy-(e.clientY-r.top)*150/r.height)/M.sc+M.z0;if(inRoom(x,z))jumpTo(x,z)};


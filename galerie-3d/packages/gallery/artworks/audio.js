/* ===== Parcours audio : un commentaire MP3 par tableau =====
   Dans la fiche du tableau (édition), on ajoute le fichier ; le visiteur voit alors une icône « casque » sur la fiche, à côté des flèches et
   dans la liste des œuvres. Le son est gardé dans le projet (k.audio) ; à la publication il devient un fichier du dossier img/.
   Un seul son à la fois : quand le tableau sort du champ de la caméra, ou qu'on passe à un autre, il s'éteint en fondu (environ 1 s) ;
   sur iPhone le volume n'est pas réglable par une page : le son s'y coupe au bout de la même seconde. Limite : la visite guidée ne les lance pas d'elle-même. */
const CASQUE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18v-6a8 8 0 0 1 16 0v6"/><path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>';
const SON={a:new Audio,de:null,vu:null/* tableau regardé au lancement */,source:'',adresse:'',niveau:1,quitte:false/* on est passé à un autre tableau */,montre:false/* son tableau a été dans le champ */,horloge:0};
/* sur le mur : pastille « casque » à droite du cadre, au niveau de son coin du bas ; bleue pendant la lecture. Une matière par état, gardées (keep) quand les tableaux sont raccrochés */
const PASTILLES={};
function matSon(joue){let m=PASTILLES[joue];if(m)return m;
  const t=new BABYLON.DynamicTexture('son'+joue,{width:256,height:256},scene,true),x=t.getContext(),trait=joue?'#fff':'#1d2430';
  x.fillStyle=joue?'#1a5fd6':'#fff';x.beginPath();x.arc(128,128,120,0,7);x.fill();x.lineWidth=6;x.strokeStyle=joue?'#1a5fd6':'#8a929e';x.stroke();
  x.translate(56,56);x.scale(6,6);x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.strokeStyle=trait;x.stroke(new Path2D('M4 18v-6a8 8 0 0 1 16 0v6M4 14h3v6H5.500A1.500 1.500 0 0 1 4 18.500zM20 14h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500z'));
  t.update();t.hasAlpha=true;m=PASTILLES[joue]=new BABYLON.StandardMaterial('pastille'+joue,scene);m.metadata={keep:1};m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveTexture=m.opacityTexture=t;m.emissiveColor=BABYLON.Color3.Black()/* la couleur vient toute de l’image (ajoutée à elle, elle blanchissait le casque) */;return m}
function pastilleSon(k,racine,fw,fh){if(!k.audio)return;const p=BABYLON.MeshBuilder.CreatePlane('son',{size:.11},scene);p.parent=racine;p.position.set(fw/2+.09,-fh/2+.055,-.006);p.material=matSon(!!SON.de&&SON.de===k&&!SON.a.paused);p.metadata={son:k}}
function boutonsSon(){const joue=!!SON.de&&!SON.a.paused,mot=document.documentElement.lang==='en'/* lue sur la page : ce fichier s'exécute avant celui de la visite */?(joue?'Pause':'Listen'):(joue?'Pause':'Écouter');
  for(const [id,texte] of [['ca_son',true],['wab',false]]){const b=$(id),w=VISITE.tableau;b.innerHTML=CASQUE+(texte?'<span>'+mot+'</span>':'');b.classList.toggle('joue',joue&&SON.de===w);b.setAttribute('aria-label',mot);if(texte)b.hidden=!(w&&w.audio)}
  $('was').textContent=mot;
  scene.meshes.forEach(m=>{if(m.name==='son'&&m.metadata)m.material=matSon(joue&&SON.de===m.metadata.son)})}
function arreterSon(){SON.a.pause();SON.de=null;boutonsSon()}
/* fondu : une horloge pendant la lecture seulement. Hors champ, le son baisse (et remonte si on revient au tableau avant la fin) */
const enChamp=w=>!!w._r&&w._r.getChildMeshes().some(m=>m.metadata&&m.metadata.work===w&&cam.isInFrustum(m));
function fondreSon(){if(!SON.de)return;const t=performance.now(),dt=Math.min(.5,(t-SON.t)/1000);SON.t=t;/* au temps passé : un appareil lent s'éteint aussi en une seconde */const vu=enChamp(SON.de);if(vu)SON.montre=true;/* lancé sans voir le tableau : il ne s'éteint pas pour autant */
  SON.niveau=Math.max(0,Math.min(1,SON.niveau+(SON.quitte||SON.montre&&!vu?-dt:3*dt)));SON.a.volume=SON.niveau;if(!SON.niveau)arreterSon()}
SON.a.addEventListener('play',()=>{clearInterval(SON.horloge);SON.t=performance.now();SON.horloge=setInterval(fondreSon,80)});
SON.a.addEventListener('pause',()=>clearInterval(SON.horloge));
/* appelé quand le tableau regardé change (updNav) */
function suivreSon(){const change=!!SON.de&&!!VISITE.tableau&&VISITE.tableau!==SON.de&&VISITE.tableau!==SON.vu;
  if(SON.de&&(EDITION.mode!=='visit'||SON.de.audio!==SON.source||!EXPO.tableaux.includes(SON.de)||change&&SON.a.paused))return arreterSon();
  if(change)SON.quitte=true;boutonsSon()}
function ecouter(w){if(!w||!w.audio)return;
  SON.niveau=SON.a.volume=1;SON.quitte=SON.montre=false;
  if(SON.de===w&&SON.source===w.audio){if(SON.a.paused)SON.a.play().catch(e=>signale('audio',e));else SON.a.pause();return}
  if(SON.adresse){URL.revokeObjectURL(SON.adresse);SON.adresse=''}
  let src=w.audio;/* écrit dans le projet : passé au lecteur comme un fichier */
  if(src.startsWith('data:'))try{src=SON.adresse=URL.createObjectURL(new Blob([Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0))],{type:'audio/mpeg'}))}catch(e){signale('audio',e)}
  SON.de=w;SON.vu=VISITE.tableau;SON.source=w.audio;SON.a.src=src;SON.a.play().catch(e=>{signale('audio',e);if(e&&e.name==='NotSupportedError')notify(document.documentElement.lang==='en'?'This audio cannot be played.':'Ce fichier audio ne peut pas être lu.')})}
['play','pause','ended'].forEach(ev=>SON.a.addEventListener(ev,boutonsSon));
$('ca_son').onclick=()=>ecouter(VISITE.tableau);$('wab').onclick=()=>ecouter(VISITE.tableau);
/* fiche du tableau, en édition : ajouter, essayer, retirer */
function ficheSon(k){const a=$('e_au');$('e_aun').textContent=k.audio?'Audio : '+(k.audioNom||'fichier MP3'):'';$('e_aus').hidden=!k.audio;$('e_aub').lastChild.textContent=k.audio?'Remplacer l’audio (MP3)…':'Ajouter un audio (MP3)…';
  a.hidden=!k.audio;if(a.dataset.pour!==(k.audio?k.id+k.audio.length:'')){a.pause();a.dataset.pour=k.audio?k.id+k.audio.length:'';if(k.audio)a.src=k.audio;else a.removeAttribute('src')}}
$('e_aub').onclick=()=>$('e_auf').click();
$('e_auf').onchange=async e=>{const f=e.target.files[0],k=cur();e.target.value='';if(!f||!k)return;
  if(!/\.mp3$/i.test(f.name)&&f.type!=='audio/mpeg')return notify('Choisissez un fichier MP3.');
  if(f.size>15*1048576)return notify('Ce fichier pèse '+Math.round(f.size/1048576)+' Mo : 15 Mo au plus par tableau (un MP3 à 128 kbit/s d’un quart d’heure).');
  const u=await lireFic(f,'Lecture de l’audio…');if(!u)return notify('« '+f.name+' » n’a pas pu être lu.');
  k.audio='data:audio/mpeg;base64,'+u.slice(u.indexOf(',')+1);k.audioNom=f.name;syncPanel();etatModifie()};
$('e_aus').onclick=()=>{const k=cur();if(!k)return;delete k.audio;delete k.audioNom;syncPanel();etatModifie()};
/* panneau refermé : l'essai s'arrête */
APRES.etat.push(()=>{if($('ed').hidden)$('e_au').pause()});

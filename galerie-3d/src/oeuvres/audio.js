/* ===== Parcours audio : un commentaire MP3 par tableau =====
   Dans la fiche du tableau (édition), on ajoute le fichier ; le visiteur voit alors une icône « casque » sur la fiche, à côté des flèches et
   dans la liste des œuvres. Le son est gardé dans le projet (k.audio) ; à la publication il devient un fichier du dossier img/.
   Un seul son à la fois : passer à un autre tableau ou en mode édition l'arrête. Limite : la visite guidée ne les lance pas d'elle-même. */
const CASQUE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18v-6a8 8 0 0 1 16 0v6"/><path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>';
const SON={a:new Audio,de:null,source:'',adresse:''};
function boutonsSon(){const joue=!!SON.de&&!SON.a.paused,mot=document.documentElement.lang==='en'/* lue sur la page : ce fichier s'exécute avant celui de la visite */?(joue?'Pause':'Listen'):(joue?'Pause':'Écouter');
  for(const [id,texte] of [['ca_son',true],['wab',false]]){const b=$(id),w=curW;b.innerHTML=CASQUE+(texte?'<span>'+mot+'</span>':'');b.classList.toggle('joue',joue&&SON.de===w);b.setAttribute('aria-label',mot);if(texte)b.hidden=!(w&&w.audio)}
  $('was').textContent=mot}
function arreterSon(){SON.a.pause();SON.de=null;boutonsSon()}
/* appelé quand le tableau regardé change (updNav) */
function suivreSon(){if(SON.de&&(mode!=='visit'||curW!==SON.de||SON.de.audio!==SON.source||!works.includes(SON.de)))arreterSon();else boutonsSon()}
function ecouter(w){if(!w||!w.audio)return;
  if(SON.de===w&&SON.source===w.audio){if(SON.a.paused)SON.a.play().catch(e=>signale('audio',e));else SON.a.pause();return}
  if(SON.adresse){URL.revokeObjectURL(SON.adresse);SON.adresse=''}
  let src=w.audio;/* écrit dans le projet : passé au lecteur comme un fichier */
  if(src.startsWith('data:'))try{src=SON.adresse=URL.createObjectURL(new Blob([Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0))],{type:'audio/mpeg'}))}catch(e){signale('audio',e)}
  SON.de=w;SON.source=w.audio;SON.a.src=src;SON.a.play().catch(e=>{signale('audio',e);if(e&&e.name==='NotSupportedError')notify(LANG==='en'?'This audio cannot be played.':'Ce fichier audio ne peut pas être lu.')})}
['play','pause','ended'].forEach(ev=>SON.a.addEventListener(ev,boutonsSon));
$('ca_son').onclick=()=>ecouter(curW);$('wab').onclick=()=>ecouter(curW);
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

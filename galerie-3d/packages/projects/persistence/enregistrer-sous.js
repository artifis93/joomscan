/* ===== v37 : enregistrer sous… (nom + emplacement) ===== */
let lastSaveName='';const nommerProjet=n=>{lastSaveName=n};
function askName(def,desc){return new Promise(res=>{const o=document.createElement('div');o.className='nmd';
  o.innerHTML='<div class="bx" role="dialog" aria-modal="true"><h3>Enregistrer : '+desc+'</h3><label>Nom du fichier<input id="nmi" maxlength="80" spellcheck="false"></label><p>Le fichier est enregistré au format .json. Votre navigateur choisit l’emplacement : pour qu’il vous le demande à chaque fois, activez « Demander où enregistrer » dans ses réglages de téléchargement (Safari : Réglages › Général › Emplacement des téléchargements › Demander à chaque fois).</p><div class="rw2"><button type="button" id="nmc">Annuler</button><button type="button" class="pri" id="nmo">Enregistrer</button></div></div>';
  document.body.appendChild(o);const i=o.querySelector('#nmi');i.value=def;setTimeout(()=>{i.focus();i.select()},30);
  const end=v=>{o.remove();res(v)};o.querySelector('#nmc').onclick=()=>end(null);o.querySelector('#nmo').onclick=()=>end(i.value);
  o.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();end(i.value)}else if(e.key==='Escape')end(null);e.stopPropagation()};o.onclick=e=>{if(e.target===o)end(null)}})}
/* question à deux réponses ; rend vrai pour « oui ». Une fenêtre du logiciel : confirm() est refusé quand la galerie est affichée dans un cadre */
const demander=(titre,texte,oui)=>new Promise(res=>{const o=document.createElement('div');o.className='nmd';
  o.innerHTML='<div class="bx" role="dialog" aria-modal="true"><h3></h3><p></p><div class="rw2"><button type="button">Annuler</button><button type="button" class="pri"></button></div></div>';
  const [non,ok]=o.querySelectorAll('button'),end=v=>{o.remove();res(v)};o.querySelector('h3').textContent=titre;o.querySelector('p').textContent=texte;ok.textContent=oui;
  non.onclick=()=>end(false);ok.onclick=()=>end(true);o.onclick=e=>{if(e.target===o)end(false)};o.onkeydown=e=>{if(e.key==='Escape')end(false);e.stopPropagation()};document.body.append(o);non.focus()});
const cleanName=n=>(String(n||'').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g,'-').replace(/\.json$/i,'').trim()||'galerie');
/* v72 : dans l'aperçu Claude, les téléchargements passent par la capacité « downloads » (les liens de téléchargement y sont bloqués) */
const inViewer=()=>!!(window.claude&&typeof window.claude.use==='function');let DLNS=null;
const dlNS=()=>DLNS||(DLNS=(async()=>{try{return inViewer()?await window.claude.use('downloads'):null}catch(_){return null}})());
async function dlSave(name,data){const d=await dlNS();if(!d){notify('Enregistrement indisponible dans cet aperçu : ouvrez la galerie dans votre navigateur.');return}
  try{await d.save({filename:name,data});notify('Fichier enregistré : '+name);return true}catch(e){const c=e&&e.code;if(c==='declined')return;notify(c==='rate_limited'?'Une demande d’enregistrement est déjà ouverte, réessayez dans un instant.':c==='host_unavailable'?'Cette application ne peut pas enregistrer de fichier : ouvrez la galerie dans un navigateur.':'Enregistrement impossible ('+(c||'erreur')+').')}}
setTimeout(()=>{if(inViewer())dlNS()},0);
/* rend vrai si le fichier est écrit ; les étapes « enregistre » ne suivent qu'un enregistrement réussi */
async function saveAs(text,def,desc){const r=await ecrire(text,def,desc);if(r)etapes('enregistre',text,desc);return r}
async function ecrire(text,def,desc){def=cleanName(lastSaveName&&desc==='Galerie 3D'?lastSaveName:def);
  if(inViewer()){const v=await askName(def,desc);if(v===null)return;const nm=cleanName(v);if(desc==='Galerie 3D')lastSaveName=nm;return dlSave(nm+'.json',text)}
  if(window.showSaveFilePicker){try{const h=await window.showSaveFilePicker({suggestedName:def+'.json',types:[{description:desc,accept:{'application/json':['.json']}}]});const w=await h.createWritable();await w.write(text);await w.close();if(desc==='Galerie 3D')lastSaveName=h.name.replace(/\.json$/i,'');return true}catch(e){if(e&&e.name==='AbortError')return}}
  /* v128 : une seule étape : plus de fenêtre « Nom du fichier », le téléchargement part directement */const nm=cleanName(def);if(desc==='Galerie 3D')lastSaveName=nm;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=nm+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},60000);return true}
/* fichier autre qu'un projet (dossier à publier, liste Excel) : même chemin que ci-dessus, le contenu est un Blob. Rend vrai si le fichier est écrit */
async function enregistrerFichier(nom,ext,blob,description,mime){const fn=cleanName(nom)+ext;if(inViewer())return dlSave(fn,blob);
  if(window.showSaveFilePicker){try{const h=await window.showSaveFilePicker({suggestedName:fn,types:[{description,accept:{[mime]:[ext]}}]});const w=await h.createWritable();await w.write(blob);await w.close();return true}catch(e){if(e&&e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},60000/* un appareil lent n'a pas fini d'écrire un gros dossier après 3 s */);return true}

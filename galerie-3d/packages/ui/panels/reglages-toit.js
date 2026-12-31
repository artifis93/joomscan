/* État du toit : S.roof est la seule référence, et applyRoofState le seul chemin des réglages du panneau.
   applyRoofState(o)       ajoute les valeurs de o à l'état, puis refait le toit une fois ;
   applyRoofState(o,true)  pendant une saisie ou un glissement : l'état change tout de suite, le toit au plus une fois par image. */
let toitPrevu=0;
function applyRoofState(o,enDirect){S.roof=Object.assign({},S.roof||{t:'none'},o);
  if(enDirect){toitPrevu=toitPrevu||requestAnimationFrame(()=>{toitPrevu=0;buildRoof()});return}
  cancelAnimationFrame(toitPrevu);toitPrevu=0;buildRoof()}
{const cur=()=>S.roof||{t:'none'};let tgt='ti',eclairage='rail';/* dernier éclairage choisi, repris par « Éclairage » coché */
  /* tous les champs du panneau */
  const champs=()=>({t:$('rft').value,r:+$('rfr').value||1.5,c:$('rfc').value,st:$('rfs').value,sk:$('rfk').checked?1:0,lu:$('rfl').checked?1:0,bd:+$('rfb').value||0,sc:$('rfsc').value,tx:$('rtx').value,sx:$('rsx').value,lt:$('rlt').value,lc:$('rlc').value,by:+$('rby').value||2.6,bw:+$('rbw').value||11,pm:$('rpm').value,rg:+$('rrg').value||0,rc:cur().rc,ep:(()=>{const v=parseFloat(String(($('rep')||{}).value??'.3').replace(',','.'));return isNaN(v)?.3:v})()});
  const direct=()=>applyRoofState(champs(),true),up=()=>applyRoofState(champs()),sur=(ids,ev,f)=>ids.forEach(id=>$(id).addEventListener(ev,f));
  $('rft').addEventListener('change',()=>{const o=cur(),p=ROOFPRE[$('rft').value];const garde=Object.fromEntries(['lt','lc','lj','ti','si','rc','fc','ep','tir'].filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));S.roof=Object.assign({...garde,tx:'plaster',sx:'none',by:2.6,bw:11,pm:'solid',rg:0},{t:$('rft').value},p||{});applyRoofState()});
  /* curseur : la lumière change tout de suite, sans refaire le toit ; les reflets de la salle suivent quand on le lâche */
  $('rlj').addEventListener('input',()=>{S.roof=Object.assign({},cur(),{lj:+$('rlj').value/100});lumiereJour()});$('rlj').addEventListener('change',rzEnvRefresh);TOIT=TOIT||{};TOIT.jour=lumiereJour;
  $('rfs').addEventListener('change',()=>{const st=$('rfs').value;applyRoofState({st,sc:'',sx:st==='steel'?'metal':st==='wood'?'wood':'none'})});
  sur(['rfr','rfc','rfb','rfsc','rlc','rby','rbw','rrg'],'input',direct);sur(['rfk','rfl','rpm','rep'],'change',up);
  /* raccord mur / toit : gardé à part des autres champs, pour qu'il suive la forme du toit tant qu'on ne l'a pas réglé (rendu au réglage automatique à chaque changement de forme) */
  $('rjt').addEventListener('change',()=>applyRoofState({jt:$('rjt').value}));$('rjc').addEventListener('input',()=>applyRoofState({jc:$('rjc').value},true));
  /* éclairage : neon = blanc froid, le reste = blanc chaud */
  const eclairer=(lt,o)=>applyRoofState({lt,lc:lt==='neon'?'#f4f8ff':'#fff0d6',...o});
  $('rlt').addEventListener('change',()=>eclairer($('rlt').value));
  $('rlo').addEventListener('change',()=>{if(!$('rlo').checked)eclairage=cur().lt||'rail';eclairer($('rlo').checked?eclairage:'none')});
  $('rlx').onclick=()=>eclairer('none',cur().lu?{lu:0}:{});
  /* couleur des barres de spots, en direct pendant le choix ; si aucune barre n'est affichée, on les active */
  const rails=direct=>{const o=cur(),rc=$('rrc').value,deja=['rail','galerie','spot','neon'].includes(o.lt);if(!deja)notify('Barres de spots activées pour afficher leur couleur.');applyRoofState(deja?{rc}:{rc,lt:'rail',lc:'#fff0d6'},direct)};
  /* ferrures : platines, tirants, boulons, menuiseries */
  $('rfm').addEventListener('input',()=>applyRoofState({fc:$('rfm').value},true));
  $('rrc').addEventListener('input',()=>rails(true));$('rrc').addEventListener('change',()=>{if(toitPrevu||cur().rc!==$('rrc').value)rails(false)});
  $('rtx').addEventListener('change',()=>{if($('rtx').value==='img'&&!cur().ti){tgt='ti';$('rtf').click();return}up()});
  $('rsx').addEventListener('change',()=>{if($('rsx').value==='img'&&!cur().si){tgt='si';$('rtf').click();return}const sx=$('rsx').value;applyRoofState({sx,sc:sx==='none'?'':cur().sc||'#ffffff'})});
  $('rtxi').onclick=()=>{tgt='ti';$('rtf').click()};$('rsxi').onclick=()=>{tgt='si';$('rtf').click()};
  $('rtf').onchange=async e=>{const f=e.target.files[0];e.target.value='';const l=f&&await lireImg(f);if(!l)return;const c=fitCv(l.im,1024);
    const d=c.toDataURL('image/jpeg',.88),o=cur();applyRoofState({t:o.t&&o.t!=='none'?o.t:'flat',...(tgt==='ti'?{ti:d,tx:'img'}:{si:d,sx:'img',sc:o.sc||'#ffffff'})})}}
/* en édition, la visite guidée ne déplace plus la vue */
$('mode').onclick=()=>{EDITION.changer({mode:EDITION.mode==='edit'?'visit':'edit'});if(tourT&&EDITION.mode==='edit')tour(0);$('mode').textContent=EDITION.mode==='edit'?'Mode visite':'Mode édition';if(EDITION.mode==='visit'){CHOIX.oublier('tableau','meuble','cube');buildBlocks()}document.body.classList.toggle('edit',EDITION.mode==='edit');if(EDITION.mode!=='edit'&&CHOIX.texte){CHOIX.oublier('texte');buildTexts()}
  $('hint').textContent=EDITION.mode==='edit'?'Cliquez un tableau pour le sélectionner · glissez-le pour le déplacer · Suppr pour l’effacer':HINT0;buildWorks();syncPanel()};

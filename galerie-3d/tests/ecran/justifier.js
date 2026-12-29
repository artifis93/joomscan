// Présentation : les boutons d'alignement agissent même quand le navigateur ne fait rien (signalé sur Mac : « Justifier » allumé, texte centré)
// node ecran/justifier.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',viewport:{width:1000,height:700}});
const essai=(html,bouton,muet)=>p.evaluate(async([h,x,muet])=>{const T='un texte assez long pour tenir sur plusieurs lignes '.repeat(8);S.aboutH=h.replace(/T/g,T);document.getElementById('pae').click();await new Promise(r=>setTimeout(r,80));
  const ed=document.querySelector('#rte .ed'),vrai=document.execCommand.bind(document);if(muet)document.execCommand=(c,...a)=>/^justify/.test(c)||vrai(c,...a);
  ed.focus();const r=document.createRange();r.selectNodeContents(ed);const s=getSelection();s.removeAllRanges();s.addRange(r);document.querySelector('#rte [data-x='+x+']').click();document.execCommand=vrai;
  const vus=new Set(),w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);for(let n;(n=w.nextNode());){let e=n.parentElement;while(e!==ed&&getComputedStyle(e).display==='inline')e=e.parentElement;vus.add(getComputedStyle(e).textAlign)}
  const allumes=[...document.querySelectorAll('#rte [data-x^=justify].on')].map(e=>e.dataset.x);document.querySelector('#rte [data-c=save]').click();
  const d=document.createElement('div');d.innerHTML=S.aboutH;return {vus:[...vus],allumes,garde:[...d.querySelectorAll('p,div,h3,li,blockquote')].map(e=>e.style.textAlign).join()}},[html,bouton,muet]);
for(const [nom,html] of Object.entries({'un paragraphe centré':'<p style="text-align:center">T</p>','deux paragraphes dans un cadre':'<div style="border:1px solid;text-align:center"><p style="text-align:center">T</p><p style="text-align:center">T</p></div>','police posée à l’intérieur':'<p style="text-align:center"><span style="font-family:Arial;text-align:center">T</span></p>','texte sans paragraphe':'T'})){
  for(const muet of [false,true]){const r=await essai(html,'justifyFull',muet);
    ok('justifier, '+nom+(muet?' (navigateur sans effet)':''),r.vus.join()==='justify'&&r.allumes.join()==='justifyFull'&&r.garde.includes('justify'),r)}}
const d=await essai('<p style="text-align:justify">T</p>','justifyRight',true);ok('aligner à droite (navigateur sans effet)',d.vus.join()==='right'&&d.allumes.join()==='justifyRight',d);
/* l'enregistrement garde « pas en gras » et « pas en italique » (la présentation affichait tout en gras) */
const g=await p.evaluate(async()=>{S.aboutH='';document.getElementById('pae').click();await new Promise(r=>setTimeout(r,80));const ed=document.querySelector('#rte .ed');
  ed.innerHTML='<p><b style="font-weight:normal">collé </b><b><span style="font-weight: normal;">normal </span>gras <i><span style="font-style: normal">droit</span></i></b></p>';document.querySelector('#rte [data-c=save]').click();
  menuAct.about();const de=t=>{const e=[...document.querySelectorAll('#ab2p .txt *')].find(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()===t));const c=getComputedStyle(e);return [c.fontWeight,c.fontStyle].join()};
  const r={colle:de('collé'),normal:de('normal'),gras:de('gras'),droit:de('droit')};document.getElementById('ab2').hidden=true;return r});
ok('présentation : gras et non gras comme dans l’éditeur',g.colle==='400,normal'&&g.normal==='400,normal'&&g.gras==='700,normal'&&g.droit.endsWith('normal'),g);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

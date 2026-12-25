// Usage : node enregistrement/chargements-croises.js ../index.html
// Pendant qu'un fichier se charge, ce que fait l'utilisateur (vrais clics, vraies touches) ne doit ni détourner l'image vers un autre objet, ni la perdre, ni l'envoyer dans un autre projet
const {ok,ouvrir,attendre}=require('../outils');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:760}});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
const png=Buffer.from((await p.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=40;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,60,40);return c.toDataURL('image/png')})).split(',')[1],'base64'),im=n=>({name:n+'.png',mimeType:'image/png',buffer:png});
/* fichier lent : chaque lecture dure 0,9 s, comme une grosse photo sur téléphone */
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();eng.stopRenderLoop();const l=FileReader.prototype.readAsDataURL;FileReader.prototype.readAsDataURL=function(f){this.__t=setTimeout(()=>l.call(this,f),900)};const a=FileReader.prototype.abort;FileReader.prototype.abort=function(){clearTimeout(this.__t);if(this.readyState===1)a.call(this);else if(this.onabort)this.onabort()};
 window.__bas=id=>{const e=document.createElement('button');e.id=id;e.style.cssText='position:fixed;left:'+(id==='tA'?300:420)+'px;top:300px;width:100px;height:40px;z-index:70';document.body.append(e);return e}});
const clic=async id=>{const r=await p.evaluate(i=>{const q=document.getElementById(i).getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]},id);await p.mouse.click(r[0],r[1])};
/* meubles : la matière choisie pour l'un ne va pas sur l'autre */
await p.evaluate(()=>{chairs=[{x:-1,z:0,ry:0,k:'t',sh:'round',tw:1,td:1,th:.7,bs:'ped',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none'},{x:1.5,z:0,ry:0,k:'t',sh:'round',tw:1,td:1,th:.7,bs:'ped',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none'}];buildChairs();selChair(chairs[0]);__bas('tB').onclick=()=>selChair(chairs[1])});
await p.setInputFiles('#tb_tif',im('bois'));await clic('tB');await p.waitForTimeout(1800);
let r=await p.evaluate(()=>chairs.map(c=>c.tt));ok('matière d’une table : reste sur la table choisie',r[0]==='img'&&r[1]!=='img',r);
/* murs */
r=await p.evaluate(()=>{const s=$('sfs');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));$('tB').onclick=()=>{s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}))};return s.value});
await p.setInputFiles('#sff',im('crepi'));await clic('tB');await p.waitForTimeout(1800);r=await p.evaluate(()=>[!!sf(0).img,!!sf(1).img]);ok('texture d’un mur : reste sur le mur choisi',r[0]&&!r[1],r);
/* photos ajoutées, et un autre projet demandé en même temps */
await p.evaluate(()=>{window.__autre=JSON.stringify({S:{title:'Autre'},works:[],chairs:[],blocks:[],texts:[]});$('tB').onclick=()=>loadProject(JSON.parse(__autre))});
await p.setInputFiles('#f',[im('un'),im('deux')]);await clic('tB');await p.waitForTimeout(500);const m=await p.evaluate(()=>{const e=document.getElementById('occ');return e?[e.textContent,getComputedStyle(e).display]:null});await p.waitForTimeout(3000);
r=await p.evaluate(()=>[S.title||'',works.map(k=>k.title)]);ok('photos en cours d’ajout : elles vont dans l’exposition ouverte, pas dans une autre',r[0]!=='Autre'&&r[1].join()==='un,deux',r);ok('attente expliquée, avec l’avancement',!!m&&/1 sur 2/.test(m[0])&&m[1]!=='none',m);
/* touche Suppr pendant l'ajout */
await p.evaluate(()=>{sel=works[0].id;syncPanel()});await p.setInputFiles('#f',im('trois'));await p.keyboard.press('Delete');await p.waitForTimeout(1900);r=await p.evaluate(()=>works.map(k=>k.title));ok('clavier : rien n’est supprimé pendant l’attente',r.join()==='un,deux,trois',r);
/* renoncer à un fichier qui n'arrive pas (stocké en ligne) */
await p.evaluate(()=>{const g=document.getElementById('g3dnote');if(g)g.remove()});await p.setInputFiles('#f',[im('quatre'),im('cinq')]);await p.waitForTimeout(500);const an=await p.$('#occ button');if(an)await an.click();await p.waitForTimeout(1500);r=await p.evaluate(()=>[works.map(k=>k.title).join(),(document.getElementById('g3dnote')||{}).textContent||'',!!document.getElementById('occ')]);ok('bouton Annuler : l’ajout s’arrête, l’éditeur est libre',r[0]==='un,deux,trois'&&!r[1]&&!r[2],r);
await clic('tB');await p.waitForTimeout(500);ok('après l’attente, tout répond',await p.evaluate(()=>S.title==='Autre'));
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

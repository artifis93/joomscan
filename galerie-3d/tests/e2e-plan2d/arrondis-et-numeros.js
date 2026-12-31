// Usage : node e2e-plan2d/arrondis-et-numeros.js ../index.html
// Arrondir, redresser, retirer ou retailler une forme change le nombre de ses murs : tableaux, repères et couleurs des autres formes restent en place
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();works=[];buildWorks();$('plb').click()});await p.waitForFunction(()=>_PXH.L.length);
await p.evaluate(()=>{const im=cnv(20,16).toDataURL();const A=pxCreate('rect',-4,-2,2,2),B=pxCreate('rect',1,-2,2,2);pxApply();window.__A=A;window.__B=B;
  window.__mur=(q,x,z)=>{let b=0,m=9;GE.E.forEach((e,i)=>{const d=Math.hypot(e.m[0]-x,e.m[1]-z);if(d<m){m=d;b=i}});return b};
  window.__pos=k=>{if(k.wall<0||!GE.E[k.wall])return null;const p=pos(k.wall,k.a,1);return [+p[0].toFixed(2),+p[2].toFixed(2),k.wall]};
  works=[{id:'wa',title:'A',img:im,w:60,h:50,f:0,m:0,wall:__mur(A,-3,0),a:.1,y:1.5},{id:'wb',title:'B',img:im,w:60,h:50,f:0,m:0,wall:__mur(B,3,-1),a:.2,y:1.5}];
  sf(__mur(A,-2,-1)).c='#00aa00';sf(__mur(B,1,-1)).c='#aa0000';pxApply();slotCommit();
  window.__etat=()=>({a:__pos(works.find(k=>k.id==='wa')),b:__pos(works.find(k=>k.id==='wb')),rouge:GE.E.map((e,i)=>SF[i]&&SF[i].c==='#aa0000'?[+e.m[0].toFixed(1),+e.m[1].toFixed(1)]+'':0).filter(Boolean),vert:GE.E.map((e,i)=>SF[i]&&SF[i].c==='#00aa00'?[+e.m[0].toFixed(1),+e.m[1].toFixed(1)]+'':0).filter(Boolean),
    reperes:works.every(k=>k.wall<0||S.crosses.some(c=>c.wall===k.wall&&Math.abs(c.a-k.a)<.02)),absents:S.crosses.filter(c=>!GE.E[c.wall]).length,murs:GE.E.length});
  window.__champ=(i,v)=>{const e=[...document.querySelectorAll('#pxside input[data-ci],input[data-ci]')].find(x=>+x.dataset.ci===i);if(!e)return false;e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}));return true};
  window.__sel=q=>{PX.tool='sel';PX.ms=[q];PX.sel=q;pxFill();pxDraw()}});
const E=()=>p.evaluate(()=>__etat()),E0=await E();
const pareil=(e,sauf)=>JSON.stringify([e.a&&e.a.slice(0,2),e.b&&e.b.slice(0,2),e.rouge])===JSON.stringify([E0.a.slice(0,2),E0.b.slice(0,2),E0.rouge])&&e.reperes&&!e.absents&&e.vert.includes(E0.vert[0]);
ok('départ : un tableau et un mur coloré sur chaque pilier',E0.a&&E0.b&&E0.rouge.length===1&&E0.vert.length===1,E0);
const f=await p.evaluate(()=>{__sel(__A);return __champ(0,.3)});let e=await E();
ok('coins du premier pilier arrondis : tableaux, repères et couleurs restent en place',f&&e.murs>E0.murs&&pareil(e),e);
e=await p.evaluate(()=>{__sel(__A);__champ(0,1);return __etat()});ok('arrondi au maximum : le tableau du second pilier et sa couleur ne bougent pas',e.b&&e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&!e.absents&&e.reperes&&e.a&&Math.abs(e.a[1])<.35,e);
await p.evaluate(()=>{__sel(__A);__champ(0,.3)});
e=await p.evaluate(()=>{__sel(__A);$('pxd').value='.5';$('pxd').dispatchEvent(new Event('change',{bubbles:true}));return __etat()});ok('pilier arrondi rétréci : rien ne bouge sur le second',e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&!e.absents,e);
e=await p.evaluate(()=>{__sel(__A);$('pxd').value='2';$('pxd').dispatchEvent(new Event('change',{bubbles:true}));__champ(0,0);return __etat()});ok('arrondi retiré : tout revient à sa place, sans mur en trop',e.murs===E0.murs&&e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&e.vert+''===E0.vert+''&&!e.absents,e);
/* étapes d'historique posées par les boutons du panneau, sans attendre de minuterie */
await p.evaluate(()=>{__sel(__A);__champ(0,.3);$('pxhcl').click()});
e=await p.evaluate(()=>{__sel(__A);pxDelete();$('pxhsn').click();return __etat()});ok('pilier arrondi supprimé : le second garde son tableau et sa couleur',e.b&&e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&!e.absents,e);
e=await p.evaluate(()=>{$('pxhb').click();return __etat()});ok('Annuler : le pilier arrondi revient, tableaux et couleurs en place',e.b&&e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&e.murs>E0.murs&&!e.absents,e);
e=await p.evaluate(()=>{const A=S.rects.find(q=>q!==S.rects[0]&&q.cr);__sel(A);pxDelete();return __etat()});ok('supprimé de nouveau après Annuler : le second pilier est intact',e.b&&e.b.slice(0,2)+''===E0.b.slice(0,2)+''&&e.rouge+''===E0.rouge+''&&!e.absents,e);
// point ajouté, miroir : les autres arrondis restent, au bon coin
const c=await p.evaluate(()=>{const B=__B=S.rects[S.rects.length-1];__sel(B);__champ(0,0);const rd=()=>{const P=shapePoly(B);return P.filter((_,i)=>B.cr&&B.cr[i]>0).map(v=>v.map(x=>+x.toFixed(2))+'')};const lien=[...document.querySelectorAll('button,input')].length;
  B.cr=[.4,0,0,0];B.ck=['a','a','a','a'];pxApply();const r={avant:rd()};pxFlip('h');r.miroir=rd();r.b1=__etat();addVertex({q:B,i:1,pt:[2,0]});pxApply();r.ajout=rd();r.n=shapePoly(B).length;r.b2=__etat();delVertex(B,2);pxApply();r.retrait=rd();r.b3=__etat();return r});
const enPlace=x=>x.b&&x.b.slice(0,2)+''===E0.b.slice(0,2)+''&&x.rouge.includes(E0.rouge[0])&&!x.absents;
ok('miroir d’un rectangle au coin arrondi : l’arrondi change de coin',c.avant+''==='1,-2'&&c.miroir+''==='3,-2'&&enPlace(c.b1),{avant:c.avant,miroir:c.miroir,b:c.b1.b,rouge:c.b1.rouge});
ok('point ajouté puis retiré : l’arrondi, le tableau et la couleur restent',c.n===5&&c.ajout+''==='3,-2'&&c.retrait+''==='3,-2'&&enPlace(c.b2)&&enPlace(c.b3),{ajout:c.ajout,retrait:c.retrait,b2:c.b2.b,b3:c.b3.b,r2:c.b2.rouge,r3:c.b3.rouge});
ok('aucune erreur',!errs.length,errs);await b.close()})();

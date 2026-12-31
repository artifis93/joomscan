// Usage : node e2e-plan2d/menu-plan.js ../index.html
// v190 : plan 2D — barre de menus façon Illustrator, aperçu 3D flottant, panneau Formes (créer, percer)
const {ok,attendre,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1500,height:950},console:'tout'});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{const g=id=>{const b=$(id).getBoundingClientRect();return [b.top,b.height].map(Math.round)};return {mb:g('pxmb'),top:g('pxtop'),bar:getComputedStyle($('pxsv')).display}});
ok('barre de menus en haut, au-dessus de la ligne d’informations',r.mb[0]===0&&r.top[0]===r.mb[1]+1||r.top[0]===r.mb[1],r);
await p.click('#pxmb [data-m="0"]');await p.waitForTimeout(200);
const it=await p.evaluate(()=>[...document.querySelectorAll('.pxdd .mi b')].map(e=>e.textContent));ok('menu Fichier',it.includes('Enregistrer sous…')&&it.includes('Ouvrir…'),it);
await p.hover('#pxmb [data-m="2"]');await p.waitForTimeout(200);const t2=await p.evaluate(()=>document.querySelector('#pxmb .mt.on').textContent);ok('survol : passe au menu Objet',t2==='Objet',t2);
await p.hover('.pxdd .mi:has-text("Aligner")');await attendre(p,()=>document.querySelectorAll('.pxdd').length===2);
ok('sous-menu Aligner ouvert',await p.evaluate(()=>document.querySelectorAll('.pxdd').length===2));
await p.keyboard.press('Escape');await p.keyboard.press('Escape');await attendre(p,()=>!document.querySelector('.pxdd'));ok('Échap ferme',await p.evaluate(()=>!document.querySelector('.pxdd')));
// clavier
await p.keyboard.press('F10');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');await p.waitForTimeout(100);
const kh=await p.evaluate(()=>[document.querySelector('#pxmb .mt.on').textContent,document.querySelector('.pxdd .mi.hi b').textContent]);ok('navigation clavier',kh[0]==='Édition',kh);await p.keyboard.press('Escape');
// Affichage > Grille
const g0=await p.evaluate(()=>PX.grid);await p.click('#pxmb [data-m="4"]');await p.click('.pxdd .mi:has-text("Grille")');ok('Affichage › Grille bascule',await p.evaluate(()=>PX.grid)===!g0);
// Fenêtre > Historique
await p.click('#pxmb [data-m="6"]');await p.click('.pxdd .mi:has-text("Historique")');await attendre(p,()=>!!$('pxhl')&&$('pxhl').offsetParent!==null);ok('Fenêtre › Historique ouvre l’onglet',await p.evaluate(()=>!!$('pxhl')&&$('pxhl').offsetParent!==null));
await p.click('#pxmb [data-m="6"]');await p.waitForTimeout(150);const ck=await p.evaluate(()=>[...document.querySelectorAll('.pxdd .mi')].filter(e=>e.querySelector('.ck').textContent).map(e=>e.querySelector('b').textContent));ok('Fenêtre coche les panneaux visibles',ck.includes('Historique'),ck);await p.keyboard.press('Escape');
// Sélection > Tout / Désélectionner
await p.click('#pxmb [data-m="3"]');await p.click('.pxdd .mi:has-text("Tout sélectionner")');const n1=await p.evaluate(()=>PX.ms.length);await p.keyboard.press('Control+Shift+A');ok('Tout sélectionner puis Maj+Ctrl+A',n1>0&&await p.evaluate(()=>PX.ms.length)===0,n1);
// Formes
await p.click('#pxfmb');await p.waitForTimeout(200);const h0=await p.evaluate(()=>[S.rects.length,_PXH.L.length]);
await p.click('#pxfm [data-ty="star"]');await p.click('#pxfmgo');await p.waitForTimeout(1500);
const s1=await p.evaluate(()=>{const q=PX.ms[0];return [S.rects.length,q.t,q.P.length,_PXH.L[_PXH.cur].l]});ok('créer une étoile',s1[0]===h0[0]+1&&s1[2]===12,s1);
await p.fill('#pxf_n','7');await p.press('#pxf_n','Enter');await p.waitForTimeout(1200);const s2=await p.evaluate(()=>[PX.ms[0].P.length,S.rects.length,_PXH.L[_PXH.cur].l]);ok('réglage : la forme suit (7 branches)',s2[0]===14&&s2[1]===h0[0]+1,s2);
await p.click('#pxmb [data-m="2"]');await p.waitForTimeout(300);await p.keyboard.press('Escape');
await p.click('#pxun');await p.waitForTimeout(900);ok('Annuler revient à 6 branches',await p.evaluate(()=>{const q=S.rects[S.rects.length-1];return q.P&&q.P.length})===12);
// Percer la pièce
await p.evaluate(()=>{const b=S.rects.find(q=>q.base);PX.ms=[b];PX.sel=b;pxFill();pxDraw()});await p.click('#pxfm [data-ft="hole"]');await p.check('#pxf_hg');await p.fill('#pxf_hc','2');await p.fill('#pxf_hw','.5');await p.fill('#pxf_hd','.5');
await p.fill('#pxf_hx','.3');const nH=await p.evaluate(()=>S.rects.length);await p.click('#pxfmhgo');await p.waitForTimeout(800);ok('trous qui se chevauchent refusés',await p.evaluate(()=>S.rects.length)===nH&&/chevauchent/.test(await p.evaluate(()=>$('pxfmhn').textContent)),await p.evaluate(()=>$('pxfmhn').textContent));await p.fill('#pxf_hx','2');
const n2=await p.evaluate(()=>S.rects.length);
// le message reste 6 s puis laisse la place à l'aide : on note l'heure de chaque texte, car la reconstruction peut durer plus longtemps sur une machine lente
await p.evaluate(()=>{window.__msgPerce=[];new MutationObserver(()=>__msgPerce.push([$('pxfmhn').textContent,Date.now()])).observe($('pxfmhn'),{childList:true,characterData:true,subtree:true})});
await p.click('#pxfmhgo');await attendre(p,()=>__msgPerce.some(t=>/2 piliers/.test(t[0])),null,60000);await p.waitForTimeout(1500);
const pc=await p.evaluate(()=>{const i=__msgPerce.findIndex(t=>/2 piliers/.test(t[0])),s=i<0?null:__msgPerce.slice(i+1).find(t=>t[0]!==__msgPerce[i][0]);return {formes:S.rects.length,message:i<0?null:__msgPerce[i][0],gardeMs:s?s[1]-__msgPerce[i][1]:'encore affiché'}});
ok('percer la pièce : 2 piliers, message gardé',pc.formes===n2+2&&!!pc.message&&(typeof pc.gardeMs==='string'||pc.gardeMs>=5500),pc);
// Percer l'étoile au centre : refus (anneau)
await p.evaluate(()=>{const q=S.rects.find(q=>q.P&&q.P.length===12);PX.ms=[q];PX.sel=q;pxFill();pxDraw()});await p.uncheck('#pxf_hg');await p.click('#pxfmhgo');await p.waitForTimeout(300);
ok('trou fermé dans une forme : refusé avec message',await p.evaluate(()=>$('pxfmhn').classList.contains('bad')),await p.evaluate(()=>$('pxfmhn').textContent));
await p.fill('#pxf_ox','1.5');await p.click('#pxfmhgo');await p.waitForTimeout(1200);ok('entaille sur le bord',await p.evaluate(()=>$('pxfmhn').textContent)==='Forme entaillée.',await p.evaluate(()=>$('pxfmhn').textContent));
// Aperçu 3D
await p.click('#pxpvb');await p.waitForTimeout(1500);const pv=await p.evaluate(()=>{const a=$('pxpv').getBoundingClientRect(),c=$('c').getBoundingClientRect();return {fr:[a.x,a.y,a.width,a.height].map(Math.round),c:[c.x,c.y,c.width,c.height].map(Math.round),cam:scene.activeCamera.name,clip:!!scene.clipPlane,eng:[eng.getRenderWidth(),eng.getRenderHeight()]}});
ok('aperçu 3D : la vue 3D est dans la fenêtre, caméra orbite, coupe',pv.cam==='pxpvCam'&&pv.clip&&Math.abs(pv.c[0]-pv.fr[0])<3&&pv.c[2]<pv.fr[2]+2,pv);

await p.dblclick('#pxpv .pvh b');await p.waitForTimeout(800);const big=await p.evaluate(()=>[$('pxpv').getBoundingClientRect().width,$('pxcw').getBoundingClientRect().width].map(Math.round));ok('agrandir',big[0]>big[1]-20,big);

const pm=await p.evaluate(()=>{const c=scene.activeCamera;return [c.alpha,c.beta]});const bx=await p.evaluate(()=>{const r=document.querySelector('#pxpv .pvb').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
await p.mouse.move(bx[0],bx[1]);await p.mouse.down();await p.mouse.move(bx[0]+80,bx[1]+30,{steps:5});await p.mouse.up();const pm2=await p.evaluate(()=>{const c=scene.activeCamera;return [c.alpha,c.beta]});ok('glisser tourne la vue',pm2[0]!==pm[0],[pm,pm2]);
const sel0=await p.evaluate(()=>PX.ms.length);
await p.click('#pxok');await p.waitForTimeout(800);const back=await p.evaluate(()=>({cam:scene.activeCamera===cam,clip:scene.clipPlane,st:$('c').getAttribute('style'),fr:$('pxpv').hidden,w:eng.getRenderWidth()}));
ok('Voir en 3D : vue normale rétablie',back.cam&&!back.clip&&!/z-index/.test(back.st||'')&&back.fr,back);
await p.evaluate(()=>$('plb').click());await attendre(p,()=>!$('pxpv').hidden&&scene.activeCamera.name==='pxpvCam');ok('retour au plan : aperçu de nouveau affiché',await p.evaluate(()=>!$('pxpv').hidden&&scene.activeCamera.name==='pxpvCam'));
await p.keyboard.press('Shift+F3');await attendre(p,()=>$('pxpv').hidden&&scene.activeCamera===cam);ok('Maj+F3 ferme l’aperçu',await p.evaluate(()=>$('pxpv').hidden&&scene.activeCamera===cam));
// Aide
await p.keyboard.press('F1');await attendre(p,()=>!!$('pxhelp'));ok('F1 : raccourcis',await p.evaluate(()=>!!$('pxhelp')));await p.keyboard.press('Escape');ok('Échap ferme l’aide',await p.evaluate(()=>!$('pxhelp')));
// Ctrl+S : enregistrement
await p.evaluate(()=>{window.showSaveFilePicker=undefined});const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null);await p.keyboard.press('Control+s');const d=await dl;ok('Ctrl+S enregistre',!!d,d&&d.suggestedFilename());
ok('« Voir en 3D » toujours visible dans la barre de menus',await p.evaluate(()=>$('pxok').closest('#pxmb')!==null));
ok('aucune erreur',errs.length===0,errs);await b.close()})();

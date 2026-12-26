// Usage : node ecran/visite-guidee.js ../index.html
// La visite guidée s'arrête quand on ouvre une autre exposition, passe en édition ou entre dans le plan ; elle suit les tableaux réellement accrochés
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:600,height:420}});p.on('dialog',d=>d.accept().catch(()=>{}));
const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),im=cnv(20,16).toDataURL(),o={};eng.stopRenderLoop();if(mode==='edit')$('mode').click();
 works=['a','b','c'].map(id=>({id,title:id,img:im,w:80,h:60,f:2,m:0,wall:-1,a:0,y:1.5}));works.forEach(placeFree);buildWorks();const j=projectText(),arrive=async()=>{goal=null;goalYaw=null;await W(4700)};
 tour(1);o.marche=[!!tourT,curW.id];await arrive();o.suite=[!!tourT,curW.id];
 works.splice(works.indexOf(curW)===2?0:2,1);buildWorks();await arrive();o.enleve=[!!tourT,works.includes(curW)];
 works.forEach(k=>k.wall=-1);buildWorks();await arrive();o.vide=!!tourT;
 loadProject(JSON.parse(j));tour(1);loadProject(JSON.parse(j));o.ouvrir=[!!tourT,curW===null||works.includes(curW)];
 showCard(works[0]);loadProject({...JSON.parse(j),works:[]});o.fiche=$('card').hidden;
 loadProject(JSON.parse(j));if(mode==='edit')$('mode').click();tour(1);$('mode').click();o.edition=[mode,!!tourT];$('mode').click();tour(1);$('plb').click();await W(200);o.plan=[!$('plx').hidden,!!tourT];$('pxok').click();return o});
ok('la visite démarre au premier tableau',r.marche[0]&&!!r.marche[1],r.marche);
ok('elle passe au tableau suivant',r.suite[0]&&r.suite[1]!==r.marche[1],r.suite);
ok('tableau supprimé pendant la visite : elle continue sur ceux qui restent',r.enleve[0]&&r.enleve[1],r.enleve);
ok('plus aucun tableau accroché : la visite s’arrête',r.vide===false,r.vide);
ok('autre exposition ouverte : la visite s’arrête, l’ancien tableau est oublié',!r.ouvrir[0]&&r.ouvrir[1],r.ouvrir);
ok('autre exposition ouverte : la fiche de l’ancien tableau se ferme',r.fiche===true,r.fiche);
ok('passage en édition : la visite s’arrête',r.edition[0]==='edit'&&!r.edition[1],r.edition);
ok('entrée dans le plan : la visite s’arrête',r.plan[0]&&!r.plan[1],r.plan);
ok('aucune erreur',errs.length===0,errs);await b.close()})();

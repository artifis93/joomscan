// Usage : node e2e-plan2d/percer-travers.js ../index.html
// Formes › Percer, sens X ou Z : un trou rectangulaire traverse une cloison (on voit au travers), se rebouche, s'enregistre
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300,console:'avert'});
const r=await p.evaluate(async()=>{eng.stopRenderLoop();const W=ms=>new Promise(z=>setTimeout(z,ms));if(mode!=='edit')$('mode').click();S.roof={t:'none'};works=[];chairs.length=0;rebuildAll();$('plb').click();await W(800);
  const q=newPoly(enPilier([[-1.5,-.125],[1.5,-.125],[1.5,.125],[-1.5,.125]]));S.rects.push(q);PX.ms=[q];PX.sel=q;pxApply();await W(1200);
  const F=id=>$('pxf_'+id),regle=(id,v)=>{F(id).value=v;F(id).dispatchEvent(new Event('input',{bubbles:true}))},res={};$('pxfm').hidden=false;$('pxfm').querySelector('[data-ft=hole]').click();PX.ms=[q];
  /* rayon qui traverse la cloison à la hauteur du trou : combien d'objets rencontrés ? */
  const rayon=(x,y)=>{scene.meshes.forEach(m=>m.computeWorldMatrix(true));return scene.multiPickWithRay(new BABYLON.Ray(V(x,y,-1),V(0,0,1),2),m=>m.isEnabled()&&m.isVisible&&m.getTotalVertices()>0&&m.name!=='floor'&&m.name!=='xs'/* repères « + » des emplacements vides, visibles en édition seulement */).length};
  res.avant=rayon(0,1.5);regle('sens','x');$('pxfmhgo').click();res.mauvaisSens={n:(q.tr||[]).length,msg:$('pxfmhn').textContent};
  regle('sens','z');res.champs=[$('pxfmt').hidden,$('pxfmv').hidden];$('pxfmhgo').click();await W(1500);
  res.apres={n:(q.tr||[]).length,centre:rayon(0,1.5),bord:rayon(.8,1.5),dessous:rayon(0,.6),dessus:rayon(0,2.2),parois:scene.meshes.filter(m=>m.name==='trou').length,win:GE.WIN.filter(w=>w.t).length};
  /* forme pleine : un dessus au-dessus de la cloison ; le trou se voit sur le plan (pointillés rouges) */
  res.dessus=scene.meshes.filter(m=>m.name==='dessus'&&!m.isDisposed()).length;/* surface couverte : toute la forme (3 m × 0,25 m), pas seulement un triangle */{const d=scene.meshes.find(m=>m.name==='dessus'&&!m.isDisposed()),P=d.getVerticesData('position'),I=d.getIndices();let A=0;for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]].map(k=>[P[k*3],P[k*3+2]]);A+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2}res.aire=Math.round(A*100)/100}pxDraw();{const k=pxx.getImageData(0,0,pxx.canvas.width,pxx.canvas.height).data;let n=0;for(let i=0;i<k.length;i+=4)if(k[i]===192&&k[i+1]===57&&k[i+2]===43)n++;res.rouge=n}
  $('pxfmhgo').click();res.double=q.tr.length;
  const j=JSON.parse(projectText());res.garde=JSON.stringify(j).includes('"tr":[{"ax":"z"');const lu=MODULES.lireFormat(JSON.parse(projectText()),{S,SF,chairs});res.relu=JSON.stringify(lu).includes('"ax":"z"');
  $('pxfm').querySelector('[data-ft=hole]').click();$('pxfmhx').click();await W(1500);res.rebouche={n:(S.rects[S.rects.length-1].tr||[]).length,centre:rayon(0,1.5),parois:scene.meshes.filter(m=>m.name==='trou'&&!m.isDisposed()).length};return res});
ok('cloison pleine avant de percer',r.avant>0,r.avant);
ok('sens X sur une face de 25 cm : refusé avec une explication',r.mauvaisSens.n===0&&/20 cm/.test(r.mauvaisSens.msg),r.mauvaisSens);
ok('sens Z : champs de face affichés, trou percé',r.champs+''==='false,true'&&r.apres.n===1,{c:r.champs,n:r.apres.n});
ok('on voit à travers le trou ; la cloison reste pleine à côté, dessous et dessus',r.apres.centre===0&&r.apres.bord>0&&r.apres.dessous>0&&r.apres.dessus>0&&r.apres.parois===4&&r.apres.win===2,r.apres);
ok('la cloison est pleine (un dessus) et son trou se voit sur le plan',r.dessus===1&&r.aire===.75&&r.rouge>0,{dessus:r.dessus,aire:r.aire,rouge:r.rouge});
ok('pas deux trous au même endroit ; le trou est enregistré et relu',r.double===1&&r.garde&&r.relu,{d:r.double,g:r.garde,l:r.relu});
ok('« Reboucher » : la cloison redevient pleine',r.rebouche.n===0&&r.rebouche.centre>0&&r.rebouche.parois===0,r.rebouche);
if(process.env.CAPTURE){await p.evaluate(async()=>{const q=S.rects[S.rects.length-1];q.tr=[{ax:'z',d:0,y:1,w:.9,h:.8}];pxApply();$('pxfm').hidden=true;$('plx').hidden=true;mode!=='visit'&&$('mode').click();$('card').hidden=true;goal=null;cam.position.set(1,1.7,-3);cam.setTarget(V(0,1.3,0));eng.runRenderLoop(()=>scene.render())});await p.waitForTimeout(5000);await p.screenshot({path:process.env.CAPTURE})}
  /* forme en L : le trou dans la branche se perce des deux côtés ; en face de l'autre branche il est refusé ; le plan ne dessine rien dans le vide */
  const l=await p.evaluate(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms));S.rects.length=1;const q=newPoly(enPilier([[-1.4,-1],[-1.1,-1],[-1.1,.7],[1.35,.7],[1.35,1],[-1.4,1]]));S.rects.push(q);pxApply();PX.ms=[q];PX.lv.sh=true;await W(600);
    const champ=(id,v)=>{const e=$('pxf_'+id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},msg=()=>$('pxfmhn').textContent;
    document.querySelector('#pxfm [data-k="hn"]');const s=$('pxf_sens');s.value='z';s.dispatchEvent(new Event('change',{bubbles:true}));champ('tw','1');champ('th','1.5');champ('ty','1');
    champ('td','-0.6');$('pxfmhgo').disabled=false;$('pxfmhgo').click();const angle={n:(q.tr||[]).length,msg:msg()};
    champ('td','0');$('pxfmhgo').click();await W(900);const bon={n:(q.tr||[]).length,tun:scene.meshes.filter(m=>m.name==='trou'&&!m.isDisposed()).length};champ('td','0');const apres={msg:msg(),rouge:$('pxfmhn').classList.contains('bad')};
    pxDraw();const px=(x,z)=>Array.from(pxx.getImageData(Math.round(sx(x)*(pxx.canvas.width/pxx.canvas.clientWidth)),Math.round(sz(z)*(pxx.canvas.height/pxx.canvas.clientHeight)),1,1).data);
    const avec=[px(0,0),px(.2,-.5)];const tr=q.tr;q.tr=[];pxDraw();const sans=[px(0,0),px(.2,-.5)];q.tr=tr;pxDraw();
    return {angle,bon,apres,vide:JSON.stringify(avec)===JSON.stringify(sans)}});
  ok('L : trou en face de l’autre branche refusé avec une explication',l.angle.n===0&&/angle|traverserait/.test(l.angle.msg),l.angle);
  ok('L : trou dans la branche percé, sans message rouge ensuite',l.bon.n===1&&l.bon.tun===4&&!l.apres.rouge&&/percé/.test(l.apres.msg),{bon:l.bon,apres:l.apres});
  ok('L : le plan ne dessine rien dans le vide de la forme',l.vide,l.vide);
  /* faces faites de deux pans alignés, au milieu du trou (formes réunies, point ajouté) : percées quand même */
  const c=await p.evaluate(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms));S.rects.length=1;const q=newPoly(enPilier([[-1.4,-1],[-1.1,-1],[-1.1,.7],[0,.7],[1.35,.7],[1.35,1],[.2,1],[-1.4,1]]));q.tr=[{ax:'z',d:0,y:1,w:1,h:1.5}];S.rects.push(q);pxApply();await W(900);scene.meshes.forEach(m=>m.computeWorldMatrix(true));
    const tir=x=>scene.multiPickWithRay(new BABYLON.Ray(V(x,1.7,0),V(0,0,1),1.5),m=>m.isEnabled()&&m.isVisible&&m.name!=='xs'&&m.name!=='floor').length;
    return {milieu:[-.3,-.02,.3].map(tir),cote:tir(.9),tun:scene.meshes.filter(m=>m.name==='trou'&&!m.isDisposed()).length}});
  ok('face en deux pans alignés : le trou traverse sur toute sa largeur',c.milieu.every(n=>n===0)&&c.cote>0&&c.tun===4,c);
  /* forme rétrécie après le perçage : la 3D ne perce plus, le plan ne dessine plus de trou et le panneau le dit */
  const e=await p.evaluate(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms));S.rects.length=1;const q=newPoly(enPilier([[-.6,-.4],[.6,-.4],[.6,.4],[-.6,.4]]));q.tr=[{ax:'z',d:0,y:1,w:1,h:1}];S.rects.push(q);PX.ms=[q];PX.sel=q;PX.lv.sh=true;pxApply();await W(900);
    const image=()=>{pxDraw();return pxx.canvas.toDataURL()},avec=image(),tr=q.tr;q.tr=[];const sans=image();q.tr=tr;pxDraw();$('pxfm').hidden=false;$('pxfm').querySelector('[data-ft=hole]').click();const s=$('pxf_sens');s.value='z';s.dispatchEvent(new Event('change',{bubbles:true}));dispatchEvent(new Event('pointerup'));await W(300);
    return {meme:avec===sans,tun:scene.meshes.filter(m=>m.name==='trou'&&!m.isDisposed()).length,msg:$('pxfmhn').textContent}});
  ok('forme rétrécie : pas de trou en 3D, aucun sur le plan, et le panneau le dit',e.meme&&e.tun===0&&/n’est plus percé/.test(e.msg),e);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

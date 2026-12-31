// Usage : node ecran/lumiere-verrieres.js ../index.html
// Curseur « Lumière des verrières » : éteint, rien ne change ; allumé, relief sans lampe en plus ; gardé à l'enregistrement et au changement de toit
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1000,height:700},dialogues:true,pause:300,console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();window.__L=()=>[+hemi.intensity.toFixed(3),+hemi.groundColor.r.toFixed(3)].join();
 window.__toit=t=>{$('rft').value=t;$('rft').dispatchEvent(new Event('change',{bubbles:true}))};window.__curseur=v=>{$('rlj').value=v;for(const e of ['input','change'])$('rlj').dispatchEvent(new Event(e,{bubbles:true}))};window.__vu=()=>!$('rlj').closest('label').hidden;/* les valeurs ci-dessous sont celles sans « Réalisme renforcé » ; avec la case, voir à la fin */S.rr=0;rzSet()});
const neutre='0.62,1';
const t=await p.evaluate(()=>{const R={};for(const o of [...$('rft').options].map(o=>o.value)){__toit(o);R[o]=[__vu(),__L()]}return R});
const vitres=['cat','catoct','catpuits','cathall','glass','gablegl','vault','coffer','lantern'];
ok('curseur proposé pour tous les toits vitrés, pas sans toit',vitres.every(k=>t[k]&&t[k][0])&&!t.none[0]&&!t.flat[0],Object.entries(t).map(([k,x])=>k+':'+x[0]));
ok('éteint par défaut : lumière inchangée sur chaque toit',Object.values(t).every(x=>x[1]===neutre));
const a=await p.evaluate(()=>{__toit('cat');const n=scene.lights.length,m0=roofN[0];__curseur(70);const e=[__L(),scene.lights.length-n,roofN[0]===m0,S.roof.lj];__toit('cathall');e.push(__L(),+$('rlj').value);__toit('none');e.push(__L());__toit('cat');e.push(__L());return e});
ok('allumé : la lumière vient d’en haut, sans lampe en plus ni toit refait',a[0]==='0.772,0.44'&&a[1]===0&&a[2]&&a[3]===.7,a);ok('autre toit vitré : réglage gardé',a[4]===a[0]&&a[5]===70);ok('sans toit : lumière neutre ; toit remis : réglage retrouvé',a[6]===neutre&&a[7]===a[0],a);
const r=await p.evaluate(async()=>{const f=projectText();S.roof={t:'none'};buildRoof();loadProject(JSON.parse(f));/* le toit est construit un instant après l'ouverture */for(let i=0;i<100&&!roofN.length;i++)await new Promise(r=>setTimeout(r,50));return [__L(),+$('rlj').value]});ok('enregistré et rouvert : réglage gardé',r[0]===a[0]&&r[1]===70,r);
const m=await p.evaluate(()=>['abc',-3,99,null].map(v=>{S.roof={t:'cat',lj:v};buildRoof();return __L()}));ok('valeur abîmée dans un fichier : bornée',m[0]===neutre&&m[1]===neutre&&m[2]==='0.837,0.2'&&m[3]===neutre,m);
const g=await p.evaluate(()=>{S.roof={t:'cat',lj:.7};buildRoof();const o=$('rzon');o.checked=false;o.dispatchEvent(new Event('change',{bubbles:true}));return new Promise(f=>setTimeout(()=>{const x=[__L()];o.checked=true;o.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>f([...x,__L()]),50)},50))});ok('réaliste éteint puis rallumé : réglage gardé',g[0]==='0.996,0.44'&&g[1]===a[0],g);
/* image : dessus et côté d'un cube gris clair (avec l'image des reflets, le dessus d'un cube blanc est déjà au plus clair : il ne peut plus s'éclaircir) */
const c=await p.evaluate(async()=>{const C=rzCenter();blocks=[{id:'q',x:C.cx,z:C.cz,w:100,h:100,d:100,ry:0,c:'#b0b0b0'}];chairs=[];buildChairs();buildBlocks();const lire=async()=>{for(let i=0;i<8;i++){cam.position.set(C.cx,2.2,C.cz-2.6);cam.setTarget(new BABYLON.Vector3(C.cx,.8,C.cz));eng.beginFrame();scene.render();eng.endFrame();await new Promise(r=>setTimeout(r,15))}
  cam.position.set(C.cx,2.2,C.cz-2.6);cam.setTarget(new BABYLON.Vector3(C.cx,.8,C.cz));eng.beginFrame();scene.render();eng.endFrame();const W=eng.getRenderWidth(),H=eng.getRenderHeight(),px=(x,y,z)=>{const q=BABYLON.Vector3.Project(new BABYLON.Vector3(x,y,z),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(W,H)),d=new Uint8Array(4*81);eng._gl.readPixels(Math.round(q.x)-4,H-Math.round(q.y)-4,9,9,eng._gl.RGBA,eng._gl.UNSIGNED_BYTE,d);let s=0;for(let i=0;i<324;i+=4)s+=d[i];return Math.round(s/81)};return [px(C.cx,1,C.cz),px(C.cx,.5,C.cz-.5)]};
 S.roof={t:'cat',lj:0};buildRoof();const x=await lire();__curseur(70);const y=await lire();return {eteint:x,allume:y}});
ok('à l’image : plus d’écart entre le dessus et le côté d’un socle',(c.allume[0]-c.allume[1])>(c.eteint[0]-c.eteint[1])+8,c);
const rr=await p.evaluate(()=>{S.rr=1;S.roof={t:'cat',lj:0};rzSet();buildRoof();const e=__L();__curseur(70);const l=__L();__curseur(0);return [e,l,__L()]});
ok('avec « Réalisme renforcé » : éteint, lumière neutre ; allumé, elle vient d’en haut ; éteint de nouveau, retour exact',rr[0]==='0.74,1'&&+rr[1].split(',')[0]>.74&&rr[1].endsWith(',0.44')&&rr[2]===rr[0],rr);
ok('aucune erreur',!errs.length,errs);await b.close()})();

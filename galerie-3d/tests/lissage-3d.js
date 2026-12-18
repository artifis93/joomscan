// Usage : node lissage-3d.js ../index.html
// v187 : lignes fines nettes en 3D — lissage MSAA + FXAA sans filtre de netteté, pleine résolution à l arrêt
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
const SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1500,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const mk=(x,z,w,d)=>p.evaluate(([x,z,w,d])=>{const q=pxCreate('rect',x,z,w,d);pxApply();PX.ms=[q];PX.sel=q;pxFill();pxDraw();return S.rects.indexOf(q)},[x,z,w,d]);
const Q=i=>p.evaluate(i=>{const q=S.rects[i];return {t:q.t,ang:q.ang,r:q.r,cr:q.cr,ck:q.ck,n:shapePoly(q).length,nr:pxRoundPoly(q).length,P:shapePoly(q).map(a=>a.map(v=>Math.round(v*100)/100))}},i);
const sel=i=>p.evaluate(i=>{PX.ms=[S.rects[i]];PX.sel=S.rects[i];pxFill();pxDraw()},i);
const fld=async(lbl,v)=>{await p.evaluate(lbl=>{const l=[...document.querySelectorAll('#pxinfo .tf')].find(x=>x.firstChild.textContent===lbl);const el=l.querySelector('input');el.focus();el.select()},lbl);await p.keyboard.type(String(v));await p.keyboard.press('Enter');await p.waitForTimeout(250)};
// 1. orientation saisie
await p.evaluate(()=>{const x=document.getElementById('plx');if(x&&!x.hidden)document.getElementById('pxok').click()});await p.waitForTimeout(3000);
const i=await p.evaluate(()=>{const p=window._PP;return {s:p.samples,fx:p.fxaaEnabled,sh:p.sharpenEnabled,gl:eng.webGLVersion}});
ok('lissage : MSAA ×4 (WebGL 2) + FXAA, filtre de netteté coupé',i.fx===true&&i.sh===false&&(i.gl<2||i.s===4),i);
await p.evaluate(()=>{window.rzPipe&&rzPipe()});await p.waitForTimeout(500);
const i2=await p.evaluate(()=>{const p=window._PP;return {fx:p.fxaaEnabled,sh:p.sharpenEnabled}});ok('réglage gardé quand le rendu est reconstruit (qualité, ambiance)',i2.fx&&!i2.sh,i2);
const lv=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,1200));return [eng.getHardwareScalingLevel(),BASE]});ok('caméra à l\'arrêt : pleine résolution',Math.abs(lv[0]-lv[1])<1e-3,lv);
const r2=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,1000));eng.setHardwareScalingLevel(BASE*1.6);return [eng.getHardwareScalingLevel(),BASE]});ok('caméra à l\'arrêt : pas de baisse de résolution',Math.abs(r2[0]-r2[1])<1e-3,r2);
const r3=await p.evaluate(async()=>{scene.render();cam.position.x+=.2;scene.render();const v=window._g3dMoving();await new Promise(r=>setTimeout(r,1500));scene.render();return [v,window._g3dMoving(),eng.getHardwareScalingLevel()]});
ok('mouvement détecté, puis retour à l\'arrêt en pleine résolution',r3[0]===true&&r3[1]===false&&Math.abs(r3[2]-(await p.evaluate(()=>BASE)))<1e-3,r3);
console.log('erreurs',errs);ok('aucune erreur JavaScript',errs.length===0,errs);
await b.close()})();

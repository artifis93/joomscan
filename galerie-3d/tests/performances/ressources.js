// Usage : node performances/ressources.js ../index.html
// Ce qui ne sert plus est rendu : fichiers vidéo, images de l'historique du plan, second moteur 3D des vignettes d'espaces
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},dialogues:true,pause:200,console:'avert',init:()=>{window.__U=new Set();const c=URL.createObjectURL,r=URL.revokeObjectURL;URL.createObjectURL=o=>{const u=c.call(URL,o);if(o&&/video/.test(o.type))__U.add(u);return u};URL.revokeObjectURL=u=>{__U.delete(u);r.call(URL,u)}}});
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(4);if(mode!=='edit')$('mode').click()});
/* vidéos : une courte vidéo est fabriquée dans la page */
const v=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d'),m=new MediaRecorder(c.captureStream(20),{mimeType:'video/webm'}),L=[];m.ondataavailable=e=>L.push(e.data);m.start();for(let i=0;i<12;i++){x.fillStyle='hsl('+i*30+',90%,50%)';x.fillRect(0,0,64,48);await new Promise(r=>setTimeout(r,50))}await new Promise(r=>{m.onstop=r;m.stop()});
 const f=()=>new File(L,'film.webm',{type:'video/webm'}),W=ms=>new Promise(r=>setTimeout(r,ms));await addVideos([f(),f()]);const o={ajout:__U.size};const V=works.filter(k=>k.video);V[0].wall=-1;buildWorks();await W(2300);o.decrochee=__U.size;oterOeuvre(V[0]);await W(2300);o.supprimee=__U.size;o.reste=works.some(k=>k===V[1])&&__U.has(V[1].vsrc);
 try{loadProject({works:[{id:'x'}],S:{plan:[['a']]}})}catch(e){}await W(2300);o.refuse=__U.size;loadProject({S:{},works:[]});await W(2300);o.autre=__U.size;return o});
ok('vidéo : fichier gardé tant qu’une œuvre s’en sert (même décrochée), rendu une fois supprimée ou un autre projet ouvert',v.ajout===2&&v.decrochee===2&&v.supprimee===1&&v.reste&&v.refuse===1&&v.autre===0,v);
/* historique du plan */
const h=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),im=n=>{const c=document.createElement('canvas');c.width=c.height=60;const x=c.getContext('2d'),d=x.createImageData(60,60);let g=n*7919+1;for(let i=0;i<d.data.length;i++)d.data[i]=i%4===3?255:(g=(g*16807)%2147483647)&255;x.putImageData(d,0,0);return c.toDataURL()};
 blocks=[{id:'b',x:0,z:0,w:60,h:60,d:60,ry:0,c:'#ffffff',t:'img',im:im(0)}];buildBlocks();$('plb').click();await W(600);const pas=async n=>{blocks[0].im=im(n);$('pxhsn').click();await W(5)};await pas(1);for(let i=2;i<=70;i++){blocks[0].im=im(i);dispatchEvent(new PointerEvent('pointerup'));await W(75)}
 const n=_PXH.images(),L=_PXH.L.length;$('pxhb').click();await W(100);const recul=blocks[0].im===im(69);document.querySelector('#pxhis [data-s="0"]').click();await W(100);const inst=blocks[0].im===im(1);$('pxhcl').click();await W(50);return {n,L,recul,inst,apres:_PXH.images()}});
ok('historique : 50 états au plus, et seulement les images qu’ils montrent (instantané compris)',h.L===50&&h.n===51&&h.apres===1,h);ok('… et l’on revient toujours à la bonne image',h.recul&&h.inst,h);
/* choisir un espace */
const e=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),n=()=>BABYLON.EngineStore.Instances.length,fin=async f=>{for(let i=0;i<300&&!f();i++)await W(50)};$('plx').hidden=true;const o={avant:n()};
 for(const k of ['un','deux']){spOpen();const c=document.querySelector('#sp3g .cd');c.click();const x=$('sp3h');x.value=k==='un'?'5':'6';x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));await fin(()=>n()>o.avant);o[k]=n();$('sp3c').click();await fin(()=>n()===o.avant);o['ferme'+k]=n()}
 o.toiles=[...document.querySelectorAll('canvas')].filter(c=>c.style.left==='-9999px').length;scene.render();o.principal=BABYLON.EngineStore.LastCreatedScene===scene&&!eng.getContext?.isContextLost?.();return o}).catch(e=>({erreur:e.message}));
ok('choisir un espace : le second moteur 3D est arrêté à la fermeture, et revient à la réouverture',e.un===e.avant+1&&e.deux===e.avant+1&&e.fermeun===e.avant&&e.fermedeux===e.avant&&e.toiles===0&&e.principal,e);
ok('aucune erreur',!errs.length,errs.slice(0,5));await b.close()})();

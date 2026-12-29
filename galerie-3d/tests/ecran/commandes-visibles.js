// Usage : node ecran/commandes-visibles.js ../index.html [tel,petit,couche,tab,tabc,ord,bas]
// Chaque commande affichée est dans l'écran et n'est recouverte par rien : édition, chaque onglet, chaque fiche ouverte (tableau, meuble, plante, table, fauteuil, cube) et visite, sur 7 tailles d'écran.
const {ok,ouvrir}=require('../outils');const T={tel:[390,844],petit:[340,640],couche:[740,360],tab:[820,1180],tabc:[1024,690],ord:[1280,800],bas:[1366,640]};
(async()=>{for(const n of (process.argv[3]||Object.keys(T).join()).split(',')){const [w,h]=T[n];const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:w,height:h},dialogues:true,pause:200});
await p.waitForFunction(()=>{const l=document.getElementById('ldr');return !l||getComputedStyle(l).visibility==='hidden'});/* fondu de l'écran de chargement terminé */
const mal=await p.evaluate(async n=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),mal=[],nom=e=>e.id||Object.entries(e.dataset||{})[0]?.join('=')||(e.title||e.textContent||'').trim().slice(0,24)||e.tagName;eng.stopRenderLoop();
 /* téléphone couché : une fiche ouverte passe devant les flèches et le mini-plan (360 px de haut), on la ferme pour les retrouver */
 const devant=n==='couche'||n==='tel'||n==='petit',fiches='#ed,#et,#eb,#erz,#etb,#ef,#ec';
 /* les blocs flottants ne se chevauchent pas (sans rien faire défiler) ; une fiche garde une hauteur utile */
 const blocs=(ou,fiche)=>{const B=['#pad','#mm','#ctr','#tb','#rc2','#ec',fiche].filter(Boolean).map(i=>[i,document.querySelector(i)]).filter(([i,e])=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(([i,e])=>[i,e.getBoundingClientRect()]).filter(([i,r])=>r.width>2);
   B.forEach(([i,a],k)=>B.slice(k+1).forEach(([j,b])=>{if(fiche&&devant&&(i===fiche||j===fiche||i==='#ec'||j==='#ec'))return;const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>2&&y>2)mal.push(ou+' : '+i+' et '+j+' se chevauchent')}));
   if(fiche){const e=document.querySelector(fiche);if(e.clientHeight<Math.min(e.scrollHeight,200)-2)mal.push(ou+' : fiche haute de '+e.clientHeight+' px seulement')}};
 const voir=(ou,fiche)=>{blocs(ou,fiche);document.querySelectorAll('button,input,select,textarea,a,[role=button],canvas#mm,#map').forEach(e=>{if(e.id==='pxmk'/* mesure du plan, hors écran exprès */||e.closest('#mh')||!e.getClientRects().length||e.type==='file'||e.disabled)return;const st=getComputedStyle(e);if(st.visibility==='hidden'||st.pointerEvents==='none'||e.getBoundingClientRect().width<2)return;
   if(fiche&&devant&&!e.closest(fiche))return;
   e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   if(x<0||y<0||x>innerWidth||y>innerHeight){mal.push(ou+' : '+nom(e)+' hors écran');return}
   const t=document.elementFromPoint(x,y);if(!t||t===e||e.contains(t)||(e.labels&&[...e.labels].some(l=>l.contains(t)))||(t.tagName==='LABEL'&&t.contains(e)))return;mal.push(ou+' : '+nom(e)+' sous '+nom(t))})};
 document.body.classList.remove('dev-phone','dev-tablet','dev-desktop');document.body.classList.add({tel:'dev-phone',petit:'dev-phone',couche:'dev-phone',tab:'dev-tablet',tabc:'dev-tablet'}[n]||'dev-desktop');
 /* blocs repliés (« Version anglaise ») : ouverts, pour que leurs champs soient contrôlés aussi */document.querySelectorAll('#ed details').forEach(d=>d.open=true);
 if(mode!=='edit')$('mode').click();await W(500);voir('édition');
 for(const t of document.querySelectorAll('[data-rt]')){t.click();await W(60);voir('onglet '+t.dataset.rt)}document.querySelector('[data-rt]').click();
 const c=document.createElement('canvas');c.width=60;c.height=40;works=[0,1].map(i=>({id:'m'+i,title:'M'+i,w:90,h:60,wall:-1,a:0,y:1.5,img:c.toDataURL()}));works.forEach(placeFree);buildWorks();
 const C=rzCenter(),o={x:C.cx,z:C.cz,ry:0};chairs=[{id:'a',...o},{id:'p',k:'tr',v:'lyrata',...o},{id:'t',k:'t',sh:'rect',tw:1.2,td:.8,th:.75,bs:'leg',tc:'#ffffff',tt:'wood',bc:'#ffffff',bt:'none',...o},{id:'f',k:'f',...o}];blocks=[{id:'q',x:C.cx,z:C.cz,w:80,h:80,d:80,ry:0,c:'#ffffff',t:'wood'}];buildChairs();buildBlocks();
 const ouvre={'tableau #ed':()=>{sel=works[0].id;syncPanel()},'chaise #erz':()=>selChair(chairs[0]),'plante #erz':()=>selChair(chairs[1]),'table #etb':()=>selChair(chairs[2]),'fauteuil #ef':()=>selChair(chairs[3]),'cube #eb':()=>{selC=null;selB=blocks[0];syncPanel();fillBlock()}};
 for(const k in ouvre){sel=null;selC=null;selB=null;ouvre[k]();await W(60);const id=k.split(' ')[1];if($(id.slice(1)).hidden){mal.push(k+' ne s’ouvre pas');continue}for(const b of [...document.querySelectorAll(id+'>.ptabs>button,'+id+'>.tabs>button')].filter(b=>!b.hidden)){b.click();voir(k+'/'+b.textContent.trim(),id)}}
 sel=null;selC=null;selB=null;syncPanel();$('mode').click();await W(500);voir('visite');return mal},n);
ok(n+' '+w+' × '+h+' : toutes les commandes visibles et libres',!mal.length&&!errs.length,[...new Set(mal)].slice(0,14).concat(errs));await b.close()}})()

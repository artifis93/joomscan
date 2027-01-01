// Usage : node e2e/matieres-objets.js ../index.html
// Chaque objet du catalogue, dans chaque modèle : couleur, 7 matières toutes faites et image importée sur chacune de ses parties ;
// cubes et tables compris ; réglages gardés à la réouverture ; noms de plantes simples, noms savants encore trouvés par la recherche.
const {ok,ouvrir}=require('../outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});
const R=await p.evaluate(async()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();
  const im=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.fillStyle='#f0f';x.fillRect(0,0,8,8);return c.toDataURL()})();window._im=im;
  const mau=[],vus={};let n=0;const src=m=>{const t=m.material.albedoTexture;return t&&(t.url||t.name)};
  const boutons=()=>[...document.querySelectorAll('#erz>.ptabs>button')];
  for(const k of Object.keys(RZK)){const modeles=RZC[k]&&RZC[k].vs?Object.keys(RZC[k].vs):[undefined],F=RZC[k]&&RZC[k].fr?Object.keys(RZC[k].fr):[undefined];
    const cas=[...modeles.map(v=>({v})),...F.map(f=>({v:modeles[0],f})),...(k==='sf'?Object.keys(window.SFS).map(st=>({v:modeles[0],st})):[])];
    for(const o of cas){if(o.v==='import')continue;n++;const c={id:'z',k,x:0,z:0,ry:0,...o};if(k==='tr'&&PGS[o.v]){c.sz=PGS[o.v].sz;c.pot=PGS[o.v].pot}Object.keys(c).forEach(q=>c[q]===undefined&&delete c[q]);const nom=[k,o.v,o.f,o.st].filter(Boolean).join('/');
      chairs=[c];buildChairs();selChair(c);const T=boutons(),R=['p','s','t'].filter((x,i)=>!T[i+1].hidden);vus[nom]=R.map(x=>T['pst'.indexOf(x)+1].textContent.trim());if(R.length<2)mau.push(nom+' : une seule partie');
      const mats=()=>c._n.getChildMeshes(false).filter(m=>m.metadata&&m.metadata.chair===c&&m.material&&m.isVisible!==false&&m.name!=='cs'&&!/^sel/.test(m.name));
      for(const x of R){const a=mats().map(m=>m.material);$('erz_'+x+'c').value='#12c4e6';$('erz_'+x+'c').dispatchEvent(new Event('input'));const d=mats().map((m,i)=>m.material!==a[i]);if(!d.some(Boolean))mau.push(nom+' '+x+' couleur');
        for(const t of ['none','fabric','leather','wood','metal','marble','concrete']){$('erz_'+x+'t').value=t;$('erz_'+x+'t').onchange();if(!mats().some((m,i)=>m.material!==a[i]&&d[i]))mau.push(nom+' '+x+' '+t)}
        c.mo={[x]:{t:'img',i:im,s:2,c:'#ffffff'}};buildChairs();const q=mats().filter((m,i)=>d[i]);if(!q.length||!q.every(m=>src(m)===im&&m.getVerticesData('uv')))mau.push(nom+' '+x+' image');delete c.mo;buildChairs()}
      await new Promise(r=>setTimeout(r))}}
  return {mau,n,vus}});
ok('chaque modèle : couleur, 7 matières et image sur chaque partie ('+R.n+' modèles)',R.n>70&&!R.mau.length,R.mau.slice(0,12));
ok('plante : pot, feuillage et tronc se règlent séparément',R.vus['tr/ficus'].join('|')==='Pot|Feuillage|Tronc',R.vus['tr/ficus']);
ok('banc design et banque d’accueil : deux parties',R.vus['bm/blanc'].length===2&&R.vus['dk/blanc'].length===2,[R.vus['bm/blanc'],R.vus['dk/blanc']]);
// feuilles à découpe : la nouvelle matière garde la forme des feuilles
ok('feuilles déchirées : la forme est gardée avec une autre matière',await p.evaluate(()=>{const c={id:'z',k:'tr',v:'strelitzia',x:0,z:0,ry:0,mo:{s:{t:'fabric',c:'#aa3322'}}};chairs=[c];buildChairs();const m=c._n.getChildMeshes().find(m=>m.metadata&&m.metadata.origMat&&m.metadata.origMat.useAlphaFromAlbedoTexture);return !!m&&m.material!==m.metadata.origMat&&!!m.material.opacityTexture&&m.material.transparencyMode===1}));
ok('ancien banc d’un seul réglage : les pieds suivent encore l’assise',await p.evaluate(()=>{const c={id:'z',k:'bm',v:'blanc',x:0,z:0,ry:0,mo:{p:{t:'marble',c:'#ffffff'}}};chairs=[c];buildChairs();const m=c._n.getChildMeshes(false).filter(m=>m.name==='rzb');return m.length>2&&m.every(q=>q.material===m[0].material)}));
ok('« Répétition » agit aussi sur le bois et le marbre',await p.evaluate(()=>['wood','marble'].every(t=>fmMat('#fff',t,false,null,5).albedoTexture.uScale===5&&fmMat('#fff',t).albedoTexture.uScale===2)));
// cube
const F=path.resolve(__dirname,'../damier.png');
await p.evaluate(()=>{chairs=[];buildChairs();blocks=[{id:'b1',x:0,z:0,w:200,h:100,d:50,ry:0,c:'#d9d9d6'}];buildBlocks();selB=blocks[0];syncPanel();fillBlock()});
const cu=await p.evaluate(()=>['none','fabric','leather','wood','metal','marble','concrete'].map(t=>{const a=blocks[0]._n.material;$('eb_t').value=t;$('eb_t').onchange({target:$('eb_t')});return blocks[0]._n.material!==a&&(t==='none')===$('eb_sl').hidden}));
ok('cube : 7 matières toutes faites',cu.every(Boolean),cu);
await p.setInputFiles('#eb_if',F);await p.waitForFunction(()=>blocks[0].im&&blocks[0].t==='img',null,{timeout:20000}).catch(()=>{});
const uv=await p.evaluate(()=>{const m=blocks[0]._n,P=m.getVerticesData('position'),U=m.getVerticesData('uv'),r=[];for(let i=0;i<24;i+=4){let du=0,dv=0;for(let j=1;j<4;j++){const d=Math.hypot(P[3*i]-P[3*(i+j)],P[3*i+1]-P[3*(i+j)+1],P[3*i+2]-P[3*(i+j)+2]),e=Math.hypot(U[2*i]-U[2*(i+j)],U[2*i+1]-U[2*(i+j)+1]);r.push(Math.abs(d-e)<1e-4)}}return {img:/^data:image/.test(m.material.albedoTexture.url||m.material.albedoTexture.name),r:r.every(Boolean)}});
ok('cube : image importée, à l’échelle et sans étirement sur les six faces',uv.img&&uv.r,uv);
// revenir à « Unie » ne doit pas détruire une matière qu'un autre objet utilise
const pa=await p.evaluate(()=>{const garde=blocks;blocks=[{...garde[0],id:'u1',t:'marble',im:undefined},{...garde[0],id:'u2',t:'marble',im:undefined}];selB=blocks[0];buildBlocks();const c={id:'z',k:'bm',v:'blanc',x:0,z:0,ry:0,mo:{p:{t:'marble',c:blocks[0].c,s:1}}};chairs=[c];buildChairs();
  const mt=c._n.getChildMeshes(false).find(m=>m.metadata&&m.metadata.role==='p').material,meme=mt===blocks[0]._n.material;$('eb_t').value='';$('eb_t').onchange({target:$('eb_t')});const vivante=scene.materials.includes(mt)&&!!mt.albedoTexture&&scene.textures.includes(mt.albedoTexture);
  const n=scene.materials.length;for(let i=0;i<6;i++){$('eb_t').value=i%2?'':'marble';$('eb_t').onchange({target:$('eb_t')})}const d=scene.materials.length-n;chairs=[];buildChairs();blocks=garde;selB=blocks[0];buildBlocks();fillBlock();return {meme,vivante,d}});
ok('cube remis en « Unie » : la matière partagée reste, l’ancienne couleur est libérée',pa.meme&&pa.vivante&&pa.d<=0,pa);
// table
await p.evaluate(()=>{const c={id:'ta',k:'t',x:0,z:2,ry:0,sh:'round',tw:1.2,td:.8,th:.75,bs:'tulip',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none'};chairs=[c];buildChairs();selB=null;selChair(c)});
for(const [f,k,t] of [['tb_tif','tim','tt'],['tb_bif','bim','bt']]){await p.setInputFiles('#'+f,F);await p.waitForFunction(([k,t])=>chairs[0][k]&&chairs[0][t]==='img',[k,t],{timeout:20000}).catch(()=>{})}
const ta=await p.evaluate(()=>['tp','tb'].map(n=>{const m=chairs[0]._n.getChildMeshes().find(m=>m.name===n),t=m.material.albedoTexture;return !!t&&/^data:image/.test(t.url||t.name)}));
ok('table : image importée sur le plateau et sur le pied',ta.every(Boolean),ta);
const op=await p.evaluate(()=>['tb_tt','tb_bt'].map(i=>[...$(i).options].map(o=>o.value).join()));
ok('table : tissu et cuir proposés aussi',op.every(o=>/fabric/.test(o)&&/leather/.test(o)&&/img/.test(o)),op);
// réouverture
const re=await p.evaluate(()=>{chairs.push({id:'pl',k:'tr',v:'ficus',x:2,z:2,ry:0,mo:{p:{t:'marble',c:'#ffffff'},s:{t:'orig',c:'#aa3322'},t:{t:'wood',c:'#ffffff'}}});buildChairs();const av=projectText();loadProject(JSON.parse(av));const o=JSON.parse(projectText());const P=JSON.parse(av);return {b:JSON.stringify(o.blocks)===JSON.stringify(P.blocks),c:JSON.stringify(o.chairs)===JSON.stringify(P.chairs),bt:o.blocks[0].t,m:!!blocks[0]._n.material.albedoTexture}});
ok('enregistrer puis rouvrir garde toutes les matières',re.b&&re.c&&re.bt==='img'&&re.m,re);
// mémoire : les matières essayées sont libérées
const mem=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));await W(1700);const n=scene.materials.length,t=scene.textures.length;for(let i=0;i<25;i++){blocks[0].t='marble';blocks[0].c='#'+(0x100000+i*977).toString(16);buildBlocks()}blocks[0].t='img';blocks[0].c='#ffffff';buildBlocks();await W(1900);return [n,scene.materials.length,t,scene.textures.length]});
ok('cube : les matières essayées sont libérées',mem[1]<=mem[0]+1&&mem[3]<=mem[2]+2,mem);
// noms
const no=await p.evaluate(async()=>{const T=[...document.querySelectorAll('.fam[data-f="plantes"] .tile')].map(t=>t.textContent.trim());const q=$('fsq');q.value='lyrata';q.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(z=>setTimeout(z,50));const v=[...document.querySelectorAll('.fam .tile')].filter(t=>!t.hidden).map(t=>t.textContent.trim());q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));return {T,v,s:Object.values(RZC.tr.vs).map(v=>v[1])}});
ok('plantes : noms simples dans le catalogue et la fiche',['Oiseau de paradis','Figuier lyre','Sansevière','Caoutchouc','Palmier','Cactus'].every(n=>no.T.includes(n)&&no.s.includes(n)),no);
ok('le nom savant est encore trouvé par la recherche',no.v.join()==='Figuier lyre',no.v);
ok('aucune erreur JavaScript',!errs.length,errs);
await b.close()})()

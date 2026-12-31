// Usage : node ecran/formes-3d.js ../index.html
// Étape 0.5 : formes 3D importées sur un socle (aucun test ne les couvrait).
// 1. Lecture de chaque format par m3Parse : OBJ, STL texte, STL binaire, OFF,
//    PLY texte, PLY binaire, 3DS (avec une matière colorée).
// 2. Import par le bouton « Importer une forme 3D… » : forme posée, hauteur,
//    matière, « Redresser », format reconnu sans extension, format refusé,
//    et la forme retrouvée après réouverture de l'exposition.
// Les réglages sont dans le panneau du mobilier, pas forcément affiché : le
// test change la valeur du champ et envoie l'événement, comme le ferait un clic.
// Les fichiers d'essai sont fabriqués ici : un tétraèdre (4 sommets, 4 faces).
const {ok,attendre,ouvrir}=require('../outils');
const V=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],F=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]];
const obj=V.map(v=>'v '+v.join(' ')).join('\n')+'\n'+F.map(f=>'f '+f.map(i=>i+1).join(' ')).join('\n')+'\n';
const stlA='solid t\n'+F.map(f=>' facet normal 0 0 0\n  outer loop\n'+f.map(i=>'   vertex '+V[i].join(' ')).join('\n')+'\n  endloop\n endfacet').join('\n')+'\nendsolid t\n';
const stlB=(()=>{const b=Buffer.alloc(84+F.length*50);b.writeUInt32LE(F.length,80);F.forEach((f,k)=>{const o=84+k*50+12;f.forEach((i,j)=>V[i].forEach((x,a)=>b.writeFloatLE(x,o+j*12+a*4)))});return b})();
const off='OFF\n4 4 0\n'+V.map(v=>v.join(' ')).join('\n')+'\n'+F.map(f=>'3 '+f.join(' ')).join('\n')+'\n';
const plyEnt=f=>'ply\nformat '+f+' 1.0\nelement vertex 4\nproperty float x\nproperty float y\nproperty float z\nelement face 4\nproperty list uchar int vertex_indices\nend_header\n';
const plyA=plyEnt('ascii')+V.map(v=>v.join(' ')).join('\n')+'\n'+F.map(f=>'3 '+f.join(' ')).join('\n')+'\n';
const plyB=(()=>{const h=Buffer.from(plyEnt('binary_little_endian')),b=Buffer.alloc(4*12+4*13);let o=0;V.forEach(v=>v.forEach(x=>{b.writeFloatLE(x,o);o+=4}));F.forEach(f=>{b.writeUInt8(3,o);o++;f.forEach(i=>{b.writeInt32LE(i,o);o+=4})});return Buffer.concat([h,b.subarray(0,o)])})();
// 3DS : MAIN > EDIT > (MATIÈRE rouge) + OBJET > MAILLAGE > sommets, faces (+ faces de la matière)
const ch=(id,...parts)=>{const body=Buffer.concat(parts),h=Buffer.alloc(6);h.writeUInt16LE(id,0);h.writeUInt32LE(6+body.length,2);return Buffer.concat([h,body])};
const u16=(...n)=>{const b=Buffer.alloc(2*n.length);n.forEach((x,i)=>b.writeUInt16LE(x,i*2));return b},f32=(...n)=>{const b=Buffer.alloc(4*n.length);n.forEach((x,i)=>b.writeFloatLE(x,i*4));return b},sz=s=>Buffer.from(s+'\0','latin1');
const tds=ch(0x4D4D,ch(0x3D3D,
  ch(0xAFFF,ch(0xA000,sz('rouge')),ch(0xA020,ch(0x0011,Buffer.from([255,0,0])))),
  ch(0x4000,sz('tetra'),ch(0x4100,ch(0x4110,u16(4),f32(...V.flat())),ch(0x4120,u16(4),...F.map(f=>u16(...f,0)),ch(0x4130,sz('rouge'),u16(4,0,1,2,3)))))));
const B64={obj:Buffer.from(obj),stlA:Buffer.from(stlA),stlB,off:Buffer.from(off),plyA:Buffer.from(plyA),plyB,tds};
Object.keys(B64).forEach(k=>B64[k]=B64[k].toString('base64'));

(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert'});
// 1. lecteurs de formats
const L=await p.evaluate(B=>{const buf=s=>{const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a.buffer};
  const r={};for(const [k,e] of [['obj','obj'],['stlA','stl'],['stlB','stl'],['off','off'],['plyA','ply'],['plyB','ply'],['tds','3ds']]){try{const g=m3Parse(e,buf(B[k]));r[k]={s:g.P.length/3,t:g.I.length/3,c:g.C?g.C.slice(0,3).map(x=>Math.round(x*100)/100):null}}catch(x){r[k]={err:x.message}}}
  try{m3Parse('3ds',new ArrayBuffer(10));r.mauvais3ds='accepté'}catch(x){r.mauvais3ds=x.message}
  r.inconnu=m3Parse('xyz',new ArrayBuffer(10));return r},B64);
for(const [k,n] of [['obj','OBJ'],['stlA','STL texte'],['stlB','STL binaire'],['off','OFF'],['plyA','PLY texte'],['plyB','PLY binaire']])ok('lecture '+n+' : 4 faces, 12 sommets',L[k].s===12&&L[k].t===4,L[k]);
ok('lecture 3DS : 4 faces, couleur rouge de la matière',L.tds.t===4&&L.tds.s>=4&&JSON.stringify(L.tds.c)==='[1,0,0]',L.tds);
ok('3DS abîmé refusé avec un message',/3ds illisible/.test(L.mauvais3ds),L.mauvais3ds);
ok('extension inconnue : rien de lu',L.inconnu===null,L.inconnu);
// 2. import par le bouton, sur un socle sélectionné
await p.evaluate(()=>{const c={id:'c'+Date.now(),k:'pl',x:0,z:1,ry:0};chairs.push(c);buildChairs();selChair(c)});await attendre(p,()=>!$('m3bl').hidden&&$('m3ml').hidden);
ok('socle sélectionné : bouton « Importer une forme 3D… » visible',await p.evaluate(()=>!$('m3bl').hidden&&$('m3ml').hidden));
const pose=()=>p.waitForFunction(()=>selC&&selC._n&&selC._n.getChildMeshes().some(m=>m.name==='m3'),null,{timeout:20000}).then(()=>true,()=>false);
await p.setInputFiles('#m3f',{name:'tetra.obj',mimeType:'text/plain',buffer:Buffer.from(obj)});
ok('OBJ importé : forme posée sur le socle',await pose());
const etat=()=>p.evaluate(()=>{const c=selC,ms=c._n.getChildMeshes().filter(m=>m.name==='m3');let y0=1e9,y1=-1e9;ms.forEach(m=>{m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox;y0=Math.min(y0,bb.minimumWorld.y);y1=Math.max(y1,bb.maximumWorld.y)});
  const m=ms[0];return {v:c.v,mx:c.mx,mn:c.mn,mm:c.mm,mrx:c.mrx,h:Math.round((y1-y0)*100)/100,n:ms.length,met:m&&m.material&&m.material.metallic,rough:m&&m.material&&m.material.roughness,col:!!(m&&m.getVerticesData(BABYLON.VertexBuffer.ColorKind)),panneau:!$('m3ml').hidden&&!$('m3hl').hidden&&!$('m3rl').hidden}});
let e=await etat();ok('forme enregistrée sur le socle (format, nom) et réglages affichés',e.v==='import'&&e.mx==='obj'&&e.mn==='tetra.obj'&&e.mrx===0&&e.panneau,e);
ok('hauteur par défaut : 0,6 m',Math.abs(e.h-.6)<.02,e.h);
const regle=(id,v)=>p.evaluate(([i,v])=>{const x=$(i);x.value=v;x.dispatchEvent(new Event('change'))},[id,v]);
await regle('m3h','1.2');await pose();await p.waitForTimeout(800);e=await etat();
ok('hauteur changée à 1,2 m : la forme mesure 1,2 m',Math.abs(e.h-1.2)<.02,e.h);
await regle('m3m','bronze');await pose();await p.waitForTimeout(800);e=await etat();
ok('matière « Bronze patiné » appliquée',e.mm==='bronze'&&e.met===1&&Math.abs(e.rough-.32*(await p.evaluate(()=>rzRenforce())?.85:1))<1e-6/* métal plus lisse avec « Réalisme renforcé » */,e);
await p.evaluate(()=>$('m3r').click());await pose();await p.waitForTimeout(500);e=await etat();
ok('« Redresser » pivote d’un quart de tour',e.mrx===1,e.mrx);
// réouverture de l'exposition : la forme est dans le fichier
await p.evaluate(()=>{const id=selC.id;loadProject(JSON.parse(projectText()));selChair(chairs.find(c=>c.id===id))});
ok('après réouverture : forme 3D toujours là, mêmes réglages',await pose()&&(e=await etat(),e.v==='import'&&e.mm==='bronze'&&e.mrx===1&&Math.abs(e.h-1.2)<.02),e);
// 3DS avec couleurs, puis fichier sans extension reconnu à son contenu
await p.setInputFiles('#m3f',{name:'tetra.3ds',mimeType:'application/octet-stream',buffer:Buffer.from(B64.tds,'base64')});
await p.waitForFunction(()=>selC.mx==='3ds',null,{timeout:20000}).catch(()=>{});await pose();await p.waitForTimeout(500);
await regle('m3m','orig');await pose();await p.waitForTimeout(800);e=await etat();
ok('3DS importé, « Matières d’origine » : couleurs du fichier gardées',e.mx==='3ds'&&e.col,e);
await p.setInputFiles('#m3f',{name:'sans-extension',mimeType:'application/octet-stream',buffer:Buffer.from(stlA)});
await p.waitForFunction(()=>selC.mx==='stl',null,{timeout:20000}).catch(()=>{});e=await etat();
ok('fichier sans extension reconnu comme STL',e.mx==='stl'&&e.mn==='sans-extension',e);
await p.setInputFiles('#m3f',{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('bonjour')});
const msg=await p.waitForFunction(()=>{const n=document.getElementById('g3dnote');return n&&/Format non reconnu/.test(n.textContent)&&n.textContent},null,{timeout:10000}).then(h=>h.jsonValue(),()=>null);e=await etat();
ok('format non reconnu : message, et la forme précédente reste',!!msg&&e.mx==='stl',{msg,mx:e.mx});
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

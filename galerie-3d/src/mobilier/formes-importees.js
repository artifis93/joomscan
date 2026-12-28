/* -- 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, OFF, .babylon — format reconnu automatiquement) -- */
RZC.pl.vs.import=['#cfcfcf','Forme 3D importée'];
const M3={},M3L={p:null};
function m3Loaders(){if(BABYLON.SceneLoader&&BABYLON.SceneLoader.IsPluginForExtensionAvailable&&BABYLON.SceneLoader.IsPluginForExtensionAvailable('.glb'))return Promise.resolve();if(M3L.p)return M3L.p;
  /* le lecteur est écrit dans la page, ou dans le dossier moteur/ d'une galerie publiée ; les deux sites ne servent que de secours */
  const ici=$('lecteur3d');if(ici&&ici.textContent){const s=document.createElement('script');s.textContent=ici.textContent;document.head.appendChild(s)}
  /* même principe que pour le moteur (page/fin.html) ; SCEAU : empreinte du fichier du paquet npm. cdnjs ne propose pas ce fichier */
  const urls=[...(ici&&ici.dataset.src?[ici.dataset.src]:[]),'https://cdn.jsdelivr.net/npm/babylonjs-loaders@6.49.0/babylonjs.loaders.min.js','https://unpkg.com/babylonjs-loaders@6.49.0/babylonjs.loaders.min.js'],
    SCEAU='sha512-zuEkB53FRmoZLtx3koFLnaoPJ5Wks6cXpL+pmQ/Vq9OzKkaip64/REILGUy57uWM8yAHD7sfikEyFd4qVXCNCg==';
  return M3L.p=new Promise((ok,ko)=>{let i=0;const nx=()=>{if(BABYLON.SceneLoader.IsPluginForExtensionAvailable('.glb'))return ok();if(i>=urls.length){M3L.p=null;return ko(new Error('chargeur glTF indisponible'))}const s=document.createElement('script');s.crossOrigin='anonymous';s.integrity=SCEAU;s.src=urls[i++];s.onload=nx;s.onerror=nx;document.head.appendChild(s)};nx()})}
const m3B64=u=>{const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function m3Parse(ext,buf){if(ext==='3ds'){const g=m3Parse3ds(buf);if(!g)throw new Error('fichier .3ds illisible');return g}
  const P=[],I=[];const txt=()=>new TextDecoder().decode(new Uint8Array(buf));
  if(ext==='stl'){const dv=new DataView(buf),n=buf.byteLength>84?dv.getUint32(80,true):0;if(n&&84+n*50===buf.byteLength){for(let i=0;i<n;i++){const o=84+i*50+12;for(let k=0;k<3;k++){P.push(dv.getFloat32(o+k*12,true),dv.getFloat32(o+k*12+4,true),dv.getFloat32(o+k*12+8,true));I.push(P.length/3-1)}}}
    else{const re=/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;let m;while((m=re.exec(txt()))){P.push(+m[1],+m[2],+m[3]);I.push(P.length/3-1)}}return {P,I,zup:1}}
  if(ext==='obj'){const V2=[];txt().split('\n').forEach(l=>{const t=l.trim().split(/\s+/);if(t[0]==='v')V2.push([+t[1],+t[2],+t[3]]);else if(t[0]==='f'){const ix=t.slice(1).map(x=>{let k=parseInt(x);return k<0?V2.length+k:k-1});for(let j=1;j+1<ix.length;j++)[ix[0],ix[j],ix[j+1]].forEach(k=>{const v=V2[k];if(v){P.push(...v);I.push(P.length/3-1)}})}});return {P,I}}
  if(ext==='off'){const t=txt().replace(/#.*$/gm,'').trim().split(/\s+/);let k=t[0].toUpperCase().endsWith('OFF')?1:0;const nv=+t[k++],nf=+t[k++];k++;const V2=[];for(let i=0;i<nv;i++){V2.push([+t[k],+t[k+1],+t[k+2]]);k+=3}for(let i=0;i<nf;i++){const c=+t[k++],ix=t.slice(k,k+c).map(Number);k+=c;for(let j=1;j+1<c;j++)[ix[0],ix[j],ix[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}return {P,I}}
  if(ext==='ply'){const u8=new Uint8Array(buf);let he=0;const hs=new TextDecoder().decode(u8.slice(0,Math.min(u8.length,4096)));he=hs.indexOf('end_header');const hl=hs.slice(0,he).split('\n').map(s=>s.trim());let pos=hs.slice(0,he).length+'end_header'.length;while(u8[pos]!==10)pos++;pos++;
    const fmt=(hl.find(l=>l.startsWith('format'))||'').split(' ')[1],els=[];hl.forEach(l=>{const t=l.split(/\s+/);if(t[0]==='element')els.push({n:t[1],c:+t[2],p:[]});else if(t[0]==='property'&&els.length)els[els.length-1].p.push(t.slice(1))});
    const SZ={char:1,uchar:1,int8:1,uint8:1,short:2,ushort:2,int16:2,uint16:2,int:4,uint:4,int32:4,uint32:4,float:4,float32:4,double:8,float64:8},V2=[];
    if(fmt==='ascii'){const t=new TextDecoder().decode(u8.slice(pos)).trim().split(/\s+/).map(Number);let k=0;els.forEach(e=>{for(let i=0;i<e.c;i++){if(e.n==='vertex'){const o={};e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++];k+=c}else o[p[1]]=t[k++]});V2.push([o.x,o.y,o.z])}else if(e.n==='face'){e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++],ix=t.slice(k,k+c);k+=c;for(let j=1;j+1<c;j++)[ix[0],ix[j],ix[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}else k++})}else e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++];k+=c}else k++})}})}
    else{const dv=new DataView(buf),le=fmt!=='binary_big_endian',rd=(ty)=>{const s=SZ[ty];let v;switch(ty){case 'char':case 'int8':v=dv.getInt8(pos);break;case 'uchar':case 'uint8':v=dv.getUint8(pos);break;case 'short':case 'int16':v=dv.getInt16(pos,le);break;case 'ushort':case 'uint16':v=dv.getUint16(pos,le);break;case 'int':case 'int32':v=dv.getInt32(pos,le);break;case 'uint':case 'uint32':v=dv.getUint32(pos,le);break;case 'double':case 'float64':v=dv.getFloat64(pos,le);break;default:v=dv.getFloat32(pos,le)}pos+=s;return v};
      els.forEach(e=>{for(let i=0;i<e.c;i++){const o={};let lst=null;e.p.forEach(p=>{if(p[0]==='list'){const c=rd(p[1]),a=[];for(let j=0;j<c;j++)a.push(rd(p[2]));lst=a}else o[p[1]]=rd(p[0])});if(e.n==='vertex')V2.push([o.x,o.y,o.z]);else if(e.n==='face'&&lst)for(let j=1;j+1<lst.length;j++)[lst[0],lst[j],lst[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}})}
    if(!I.length&&V2.length)V2.forEach(v=>{P.push(...v)});return {P,I,pts:!I.length,zup:1}}
  return null}
function m3Load(c){const key=c.mx+':'+c.mdl.length+':'+c.mdl.slice(-80);if(M3[key])return M3[key];
  const ext=c.mx;M3[key]=(async()=>{if(['glb','gltf','babylon'].includes(ext)){if(ext!=='babylon')await m3Loaders();const ct=await BABYLON.SceneLoader.LoadAssetContainerAsync('',c.mdl,scene,null,'.'+ext);
      return p=>{const e=ct.instantiateModelsToScene(n=>n,false);e.rootNodes.forEach(n=>n.parent=p);return p.getChildMeshes(false)}}
    const g=m3Parse(ext,m3B64(c.mdl));if(!g||!g.P.length)throw new Error('fichier vide ou non reconnu');
    return p=>{const m=new BABYLON.Mesh('m3',scene),vd=new BABYLON.VertexData(),N=[];vd.positions=g.P.slice();if(g.I.length){vd.indices=g.I.slice();BABYLON.VertexData.ComputeNormals(vd.positions,vd.indices,N);vd.normals=N}if(g.C)vd.colors=g.C.slice();vd.applyToMesh(m);if(g.pts){m.material=new BABYLON.StandardMaterial('pt',scene);m.material.pointsCloud=true;m.material.pointSize=2}m.parent=p;m.material=m.material||rzMat('m3def',()=>{const q=rzP('#d8d4cc',.6,0);q.backFaceCulling=false;q.twoSidedLighting=true;return q});return [m]}})();
  M3[key].catch(()=>{delete M3[key]});return M3[key]}
const M3MAT={orig:'Matières d\'origine',bronze:'Bronze patiné',marbre:'Marbre blanc',platre:'Plâtre blanc',inox:'Inox poli',noir:'Noir mat',or:'Or brossé',ceram:'Céramique émaillée'};
const m3Mat=k=>rzMat('m3'+k,()=>{switch(k){case 'bronze':return rzP('#8c6239',.32,1);case 'marbre':{const q=rzP('#f2f0ec',.22,0);const t=PC.marblep||(PC.marblep=PRE.marblep());q.albedoTexture=TT(t[0],.6,.6);return q}case 'platre':return rzP('#efede8',.9,0);case 'inox':return rzP('#dfe2e6',.08,1);case 'noir':return rzP('#18181a',.7,0);case 'or':return rzP('#d4af62',.3,1);default:{const q=rzP('#f1efe9',.15,0);q.clearCoat.isEnabled=true;q.clearCoat.intensity=.8;return q}}});
/* socle : le meuble de base, puis le modèle importé à la place de la sculpture, puis la forme du socle */
RZK.pl=(r,c)=>{rzPlinth(r,c);plModele(r,c);plForme(r,c)};
function plModele(r,c){if(c.v!=='import')return;r.getChildMeshes().filter(m=>m.name==='rzs').forEach(m=>m.dispose());const ph=c.ph||1;
  if(!c.mdl){const k=BABYLON.MeshBuilder.CreateBox('rzs',{size:.22},scene);k.parent=r;k.position.y=ph+.11;k.rotation.y=.6;k.material=rzMat('m3ph',()=>{const q=rzP('#cfd3da',.5,0);q.alpha=.55;return q});k.metadata={chair:c};return}
  m3Poser(r,c,ph,1.2,.6)}
/* pose la forme importée de c sur le plan y0 de r, centrée : hauteur c.mh (défaut hdef), largeur au plus lmax ; fin(taille) une fois posée */
function m3Poser(r,c,y0,lmax,hdef,fin){const hold=new BABYLON.TransformNode('m3h',scene);hold.parent=r;
  m3Load(c).then(mk=>{if(c._n!==r||r.isDisposed())return;const inner=new BABYLON.TransformNode('m3i',scene);inner.parent=hold;inner.rotation.x=-(c.mrx||0)*Math.PI/2;const ms=mk(inner);
    hold.computeWorldMatrix(true);ms.forEach(m=>{m.metadata={chair:c,role:'s'};m.isPickable=true;m.receiveShadows=true;if(c.mm&&c.mm!=='orig'){m.useVertexColors=false;m.material=m3Mat(c.mm);if(!['glb','gltf','babylon'].includes(c.mx)){m.material.backFaceCulling=false;m.material.twoSidedLighting=true}}});
    r.computeWorldMatrix(true);const inv=BABYLON.Matrix.Invert(r.getWorldMatrix());let mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);ms.forEach(m=>{m.computeWorldMatrix(true);const bi=m.getBoundingInfo();bi.update(m.getWorldMatrix());bi.boundingBox.vectorsWorld.forEach(w=>{const v=BABYLON.Vector3.TransformCoordinates(w,inv);mn=BABYLON.Vector3.Minimize(mn,v);mx=BABYLON.Vector3.Maximize(mx,v)})});
    const sz=mx.subtract(mn);if(!(sz.y>0))return;const H=c.mh||hdef,sc=Math.min(H/sz.y,lmax/Math.max(sz.x,sz.z,1e-6));hold.scaling.setAll(sc);hold.position.set(-(mn.x+mx.x)/2*sc,y0-mn.y*sc,-(mn.z+mx.z)/2*sc);if(fin)fin(sz.scale(sc));window.pxMatieres?.(c);try{sunList()}catch(e){signale('ombres',e)}})
  .catch(e=>{signale('forme 3D',e);notify('Impossible de lire la forme 3D : '+(e&&e.message||e))})}
async function m3Import(files){const c=selC;if(!c||!['pl','vt'].includes(c.k))return;files=[...files];const rd=async f=>{const u=await lireFic(f);if(!u)throw new Error(patienter.annule?'abandonné.':'« '+f.name+' » n’a pas pu être lu.');return u},ex=f=>(f.name.split('.').pop()||'').toLowerCase(),OK=['glb','gltf','obj','stl','ply','off','babylon','3ds'];
  let main=files.find(f=>['glb','gltf','babylon'].includes(ex(f)))||files.find(f=>OK.includes(ex(f)));
  if(!main){/* format reconnu par la signature du fichier */const f=files[0],b=new Uint8Array(await f.slice(0,84).arrayBuffer()),h=new TextDecoder().decode(b);const e=b[0]===0x4D&&b[1]===0x4D&&b.length>6&&(b[6]===0x02||b[6]===0x3D)?'3ds':h.startsWith('glTF')?'glb':/^ply/.test(h)?'ply':/^\s*solid/.test(h)?'stl':/^OFF/.test(h)?'off':/^\s*\{/.test(h)?'gltf':/^(v |#|o |mtllib)/m.test(h)?'obj':f.size>84?'stl':null;if(!e){notify('Format non reconnu. Formats acceptés : 3DS (3ds Max), GLB, glTF, OBJ, STL, PLY, OFF, .babylon.');return}main=f;main._ext=e}
  const e=main._ext||ex(main);if(main.size>40e6){notify('Fichier trop lourd ('+(main.size/1e6).toFixed(0)+' Mo) : 40 Mo maximum. Réduisez le modèle (GLB compressé conseillé).');return}
  notify('Lecture de « '+main.name+' »…');let url=await rd(main);
  if(e==='gltf'&&files.length>1){/* glTF avec fichiers séparés (.bin, textures) : tout est intégré */try{const j=JSON.parse(decodeURIComponent(escape(atob(url.slice(url.indexOf(',')+1)))));const fx={};for(const f of files)if(f!==main)fx[f.name]=await rd(f);(j.buffers||[]).concat(j.images||[]).forEach(b=>{if(b.uri&&fx[decodeURIComponent(b.uri.split('/').pop())])b.uri=fx[decodeURIComponent(b.uri.split('/').pop())]});url='data:model/gltf+json;base64,'+btoa(unescape(encodeURIComponent(JSON.stringify(j))))}catch(err){/* la forme est quand même posée, peut-être sans ses textures : le dire */signale('forme 3D importée',err);notify('Les fichiers joints au glTF (.bin, textures) n’ont pas pu être intégrés : la forme peut s’afficher sans ses textures.')}}
  const vt=c.k==='vt';if(vt)c.vc='import';else c.v='import';c.mdl=url;c.mx=e;c.mn=main.name;c.mrx=['stl','ply','off','3ds'].includes(e)?1:0;c.mm=c.mm||'orig';c.mh=c.mh||(vt?.4:.6);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}notify('Forme 3D « '+main.name+(vt?' » posée dans la vitrine : le verre s’ajuste à sa taille.':' » posée sur le socle.'))}
{const s=document.getElementById('rzop');if(s&&!document.getElementById('m3op')){const w=document.createElement('span');w.id='m3op';w.style.cssText='display:contents';
  w.innerHTML='<label id="m3bl"><button type="button" id="m3b" title="3DS (3ds Max), GLB, glTF (+ .bin et textures), OBJ, STL, PLY, OFF, .babylon : le format est reconnu automatiquement">Importer une forme 3D…</button><input id="m3f" type="file" multiple accept=".3ds,.glb,.gltf,.bin,.png,.jpg,.jpeg,.obj,.stl,.ply,.off,.babylon" hidden></label>'+
   '<label id="m3ml">Matière<select id="m3m">'+Object.entries(M3MAT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select></label><label id="m3hl">Hauteur de la forme (m)<input id="m3h" type="number" min="0.1" max="3" step="0.05" style="width:4.5em"></label><label id="m3rl"><button type="button" id="m3r" title="Pivoter la forme de 90° (si elle arrive couchée)">Redresser ⟳</button></label>';s.appendChild(w);
  const g=$;g('m3b').onclick=()=>g('m3f').click();g('m3f').onchange=e=>{const f=e.target.files;if(f&&f.length)patienter('Lecture de la forme 3D…',()=>m3Import(f)).catch(err=>notify('Import impossible : '+err.message));e.target.value=''};
  g('m3m').onchange=e=>{if(selC){selC.mm=e.target.value;buildChairs()}};g('m3h').onchange=e=>{if(selC){selC.mh=Math.max(.1,Math.min(3,+String(e.target.value).replace(',','.')||.6));buildChairs()}};g('m3r').onclick=()=>{if(selC){selC.mrx=((selC.mrx||0)+1)%4;buildChairs()}}}}
RZF.push(c=>{const g=$;if(!g('m3bl'))return;const t=c&&['pl','vt'].includes(c.k),im=t&&(c.k==='vt'?c.vc==='import':c.v==='import')&&c.mdl;g('m3bl').hidden=!t;['m3ml','m3hl','m3rl'].forEach(i=>g(i).hidden=!im);if(im){g('m3m').value=c.mm||'orig';g('m3h').value=c.mh||.6}});
/* -- 6. Format .3ds (3ds Max / 3D Studio) : objets, couleurs des matières, groupes de lissage -- */
function m3Parse3ds(buf){const dv=new DataView(buf),N=buf.byteLength,mats={},objs=[];if(N<6||dv.getUint16(0,true)!==0x4D4D)return null;
  const str=o=>{let s='';while(o<N&&dv.getUint8(o)){s+=String.fromCharCode(dv.getUint8(o));o++}return [s,o+1]};
  const col=(o,e)=>{let c=null;while(o+6<=e){const id=dv.getUint16(o,true),ln=dv.getUint32(o+2,true);if(ln<6)break;if(id===0x0010||id===0x0013)c=[dv.getFloat32(o+6,true),dv.getFloat32(o+10,true),dv.getFloat32(o+14,true)];else if((id===0x0011||id===0x0012)&&!c)c=[dv.getUint8(o+6)/255,dv.getUint8(o+7)/255,dv.getUint8(o+8)/255];o+=ln}return c};
  const walk=(o,e,fn)=>{while(o+6<=e){const id=dv.getUint16(o,true),ln=dv.getUint32(o+2,true);if(ln<6||o+ln>e)break;fn(id,o+6,o+ln);o+=ln}};
  let cur=null;
  const mesh=(id,o,e)=>{if(id===0x4110){const n=dv.getUint16(o,true);cur.v=new Float32Array(n*3);for(let i=0;i<n*3;i++)cur.v[i]=dv.getFloat32(o+2+i*4,true)}
    else if(id===0x4120){const n=dv.getUint16(o,true);cur.f=new Uint16Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)cur.f[i*3+k]=dv.getUint16(o+2+i*8+k*2,true);
      walk(o+2+n*8,e,(id2,o2,e2)=>{if(id2===0x4130){const [nm,p]=str(o2),m=dv.getUint16(p,true),fl=[];for(let i=0;i<m;i++)fl.push(dv.getUint16(p+2+i*2,true));cur.g.push([nm,fl])}else if(id2===0x4150){const n2=Math.min(n,(e2-o2)>>2);cur.sm=new Uint32Array(n2);for(let i=0;i<n2;i++)cur.sm[i]=dv.getUint32(o2+i*4,true)}})}};
  walk(0,N,(id,o,e)=>{if(id!==0x4D4D)return;walk(o,e,(id1,o1,e1)=>{if(id1!==0x3D3D)return;walk(o1,e1,(id2,o2,e2)=>{
    if(id2===0xAFFF){let nm='',c=null;walk(o2,e2,(i3,o3,e3)=>{if(i3===0xA000)nm=str(o3)[0];else if(i3===0xA020)c=col(o3,e3)});mats[nm]=c||[.8,.8,.8]}
    else if(id2===0x4000){const [nm,p]=str(o2);walk(p,e2,(i3,o3,e3)=>{if(i3===0x4100){cur={n:nm,v:null,f:null,g:[],sm:null};walk(o3,e3,mesh);if(cur.v&&cur.f)objs.push(cur)}})}})})});
  if(!objs.length)return null;const P=[],I=[],C=[];let colored=false;
  objs.forEach(ob=>{const nf=ob.f.length/3,fc=new Array(nf).fill(null);ob.g.forEach(([nm,fl])=>{const c=mats[nm];if(c){colored=true;fl.forEach(i=>{if(i<nf)fc[i]=c})}});const map=new Map();
    for(let i=0;i<nf;i++){const sg=ob.sm?ob.sm[i]:0,c=fc[i]||[.82,.8,.77];for(let k=0;k<3;k++){const vi=ob.f[i*3+k];/* un sommet n'est partagé qu'entre faces du même groupe de lissage et de la même matière */const key=sg?vi+'|'+sg+'|'+c.join():'f'+i+'|'+k;let ix=map.get(key);
      if(ix===undefined){ix=P.length/3;map.set(key,ix);P.push(ob.v[vi*3],ob.v[vi*3+1],ob.v[vi*3+2]);C.push(c[0],c[1],c[2],1)}I.push(ix)}}});
  return {P,I,C:colored?C:null,zup:1}}
/* -- 7. Forme du socle : cube ou cylindre (diamètre réglable) -- */
const PLF={cube:'Cube',cyl:'Cylindre',cylf:'Colonne fine',cyll:'Cylindre large'};
function plForme(r,c){const f=c.pf||'cube';if(f==='cube')return;const ph=c.ph||1,d=f==='cylf'?.34:f==='cyll'?.66:.5;
  let mat=null;r.getChildMeshes(true).filter(m=>m.name==='rzb').forEach(m=>{if(!mat&&m.position.y>.05)mat=m.material;m.dispose()});
  const b=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:d,height:ph-.02,tessellation:72},scene);b.parent=r;b.position.y=.02+(ph-.02)/2;b.material=mat||rzMat('plw',()=>rzP('#efeeeb',.85,0));b.metadata={chair:c};b.receiveShadows=true;
  /* joint creux en pied, comme sur le cube */const g=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:d-.03,height:.02,tessellation:72},scene);g.parent=r;g.position.y=.01;g.material=rzMat('gap',()=>rzP('#2a2a2c',.8,0));g.metadata={chair:c};
  try{sunList()}catch(e){signale('ombres',e)}}
{const h=document.getElementById('rzhl');if(h&&!document.getElementById('plfl')){const l=document.createElement('label');l.id='plfl';l.hidden=true;l.innerHTML='Forme du socle<select id="plf">'+Object.entries(PLF).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select>';h.after(l);
  document.getElementById('plf').onchange=e=>{if(selC&&['pl','vt'].includes(selC.k)){selC.pf=e.target.value;buildChairs();try{selChair(selC)}catch(e){signale('fiche du meuble',e)}}}}}
RZF.push(c=>{const l=$('plfl');if(!l)return;const t=c&&['pl','vt'].includes(c.k);l.hidden=!t;if(t)$('plf').value=c.pf||'cube'});
/* -- 8. Vitrine : forme 3D importée comme sur le socle, verre ajusté à la forme, socle cube ou cylindre --
   Sans forme importée, la vitrine reste celle d'origine : socle 60 cm, verre 58 × 55 cm, nœud bronze.
   Avec une forme : verre à 6 cm de la forme sur les côtés et 8 cm au-dessus ; le socle s'élargit si le verre le dépasse.
   Socle cylindrique : verre cylindrique, de diamètre assez grand pour contenir l'empreinte de la forme. */
const VTF={cube:.6,cyl:.6,cylf:.44,cyll:.8},vtImport=c=>c.vc==='import'&&!!c.mdl;
function vtCaisse(r,c,gw,gd,gh,ajuste){(r._vtc||[]).forEach(m=>m.dispose());const f=c.pf||'cube',rond=f!=='cube',ph=c.ph||1,v=c.v||'blanc',n=VTF[f]||.6;
  const bd=rzMat('desk'+v,()=>rzP(v==='noir'?'#1f1f21':'#efeeeb',v==='noir'?.4:.75,0)),bw=Math.max(n,gw+.02),bp=rond?bw:Math.max(n,gd+.02);
  const b=rond?BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:bw,height:ph,tessellation:72},scene):Box({width:bw,height:ph,depth:bp},'rzb');b.parent=r;b.position.y=ph/2;b.material=bd;b.metadata={chair:c};
  const g=rond?BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:gw,height:gh,tessellation:72},scene):Box({width:gw,height:gh,depth:gd},'rzb');g.parent=r;g.position.y=ph+.005+gh/2;g.metadata={chair:c};
  g.material=rzMat('vglass',()=>{const q=rzP('#d8ecf2',.02,0);q.alpha=.17;q.transparencyMode=2;q.environmentIntensity=1.2;q.backFaceCulling=false;q.useAlphaFresnel=true;return q});
  /* arêtes du verre : sans elles, la cloche disparaît devant un mur clair */
  g.enableEdgesRendering(.95);g.edgesWidth=rond?.9:.55;g.edgesColor=new BABYLON.Color4(.36,.45,.52,.75);r._vtc=[b,g];
  /* encombrement réel pour le plan et les collisions ; pas enregistré dans le fichier (recalculé à l'ouverture) */
  if(ajuste)Object.defineProperty(c,'_vt',{value:[bw,bp,ph+.005+gh],writable:true,configurable:true,enumerable:false});else delete c._vt}
function vtConstruire(r,c){const ph=c.ph||1,n=VTF[c.pf||'cube']||.6;vtCaisse(r,c,n-.02,n-.02,.55,false);
  if(!vtImport(c)){const o=BABYLON.MeshBuilder.CreateTorusKnot('rzs',{radius:.08,tube:.022,radialSegments:120,tubularSegments:16,p:3,q:2},scene);o.parent=r;o.position.y=ph+.15;o.material=rzMat('bronze',()=>rzP('#b07d3e',.22,1));o.metadata={chair:c};return}
  const m=.06;m3Poser(r,c,ph,1.2,.4,s=>{const rond=(c.pf||'cube')!=='cube',gw=Math.max(.25,(rond?Math.hypot(s.x,s.z):s.x)+2*m),gd=rond?gw:Math.max(.25,s.z+2*m);
    vtCaisse(r,c,gw,gd,Math.max(.2,s.y+.08),true);try{if(typeof pxDraw==='function')pxDraw()}catch(e){signale('plan 2D',e)}})}
RZK.vt=vtConstruire;RZT.vt=c=>c._vt||[VTF[c.pf||'cube']||.6,VTF[c.pf||'cube']||.6,(c.ph||1)+.6];
/* contenu de la vitrine : la sculpture d'origine, ou la forme importée (une fois un fichier choisi) */
{const b=document.getElementById('m3bl');if(b&&!document.getElementById('vtcl')){const l=document.createElement('label');l.id='vtcl';l.hidden=true;l.innerHTML='Contenu<select id="vtc"><option value="noeud">Sculpture bronze</option><option value="import">Forme 3D importée</option></select>';b.before(l);
  document.getElementById('vtc').onchange=e=>{const c=selC;if(!c||c.k!=='vt')return;if(e.target.value==='import'&&c.mdl)c.vc='import';else delete c.vc;buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}}}
RZF.push(c=>{const l=$('vtcl');if(!l)return;const t=c&&c.k==='vt';l.hidden=!t;if(!t)return;const s=$('vtc');s.options[1].disabled=!c.mdl;s.value=vtImport(c)?'import':'noeud'});

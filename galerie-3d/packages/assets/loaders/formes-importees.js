/* Lecture des formes 3D importées (GLB, glTF, OBJ, STL, PLY, OFF, .babylon, 3DS) : fichier → forme prête à poser */
const M3={},M3L={p:null};
function m3Loaders(){if(BABYLON.SceneLoader&&BABYLON.SceneLoader.IsPluginForExtensionAvailable&&BABYLON.SceneLoader.IsPluginForExtensionAvailable('.glb'))return Promise.resolve();if(M3L.p)return M3L.p;
  /* le lecteur est écrit dans la page, ou dans le dossier moteur/ d'une galerie publiée ; les deux sites ne servent que de secours */
  const ici=$('lecteur3d');if(ici&&ici.textContent){const s=document.createElement('script');s.textContent=ici.textContent;document.head.appendChild(s)}
  /* même principe que pour le moteur (page/fin.html) ; SCEAU : empreinte du fichier du paquet npm. cdnjs ne propose pas ce fichier */
  const urls=[...(ici&&ici.dataset.src?[ici.dataset.src]:[]),'https://cdn.jsdelivr.net/npm/babylonjs-loaders@9.40.0/babylonjs.loaders.min.js','https://unpkg.com/babylonjs-loaders@9.40.0/babylonjs.loaders.min.js'],
    SCEAU='sha512-Llgh7AYDeBbMlNaLGGkIowj/DjNaKSA1HUu9+WmWOYdIBARkNtLDy21yY3DRX6fcWVP648lzfsxeaoTe2U11mw==';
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
  const ext=c.mx;M3[key]=(async()=>{if(['glb','gltf','babylon'].includes(ext)){if(ext!=='babylon')await m3Loaders();const ct=await BABYLON.LoadAssetContainerAsync(c.mdl,scene,{pluginExtension:'.'+ext});
      return p=>{const e=ct.instantiateModelsToScene(n=>n,false);e.rootNodes.forEach(n=>n.parent=p);return p.getChildMeshes(false)}}
    const g=m3Parse(ext,m3B64(c.mdl));if(!g||!g.P.length)throw new Error('fichier vide ou non reconnu');
    return p=>{const m=new BABYLON.Mesh('m3',scene),vd=new BABYLON.VertexData(),N=[];vd.positions=g.P.slice();if(g.I.length){vd.indices=g.I.slice();BABYLON.VertexData.ComputeNormals(vd.positions,vd.indices,N);vd.normals=N}if(g.C)vd.colors=g.C.slice();vd.applyToMesh(m);if(g.pts){m.material=new BABYLON.StandardMaterial('pt',scene);m.material.pointsCloud=true;m.material.pointSize=2}m.parent=p;m.material=m.material||rzMat('m3def',()=>{const q=rzP('#d8d4cc',.6,0);q.backFaceCulling=false;q.twoSidedLighting=true;return q});return [m]}})();
  M3[key].catch(()=>{delete M3[key]});return M3[key]}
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

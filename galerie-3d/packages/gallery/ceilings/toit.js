/* ===== Bibliothèque de toits (optionnelle) : plafond, verrière, deux pentes, monopente, pyramide, dôme ===== */
function roofPoly(pts,Y,mat){let ar=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)pts=pts.slice().reverse();const T=tri(pts),ps=[],uv=[],nm=[];pts.forEach(p=>{ps.push(p[0],Y(p[0],p[1]),p[1]);uv.push(p[0]/2.4,p[1]/2.4)});BABYLON.VertexData.ComputeNormals(ps,T,nm);
  const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=T;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;m.isPickable=false;roofN.push(m);return m}
function clipHP(p,f){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o.filter((p,i)=>{const q=o[(i+1)%o.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6})}
const ROOFPRE={flat:{r:1.5,c:'#f2f2f0',st:'none',sk:0,lu:0,bd:0},light:{r:1.5,c:'#f4f4f2',st:'white',sk:0,lu:1,bd:0},glass:{r:1.5,c:'#e8e8e6',st:'steel',sk:0,lu:0,bd:0,sx:'metal'},
  gable:{r:1.8,c:'#e5e6e3',st:'steel',sk:1,lu:0,bd:1.2,sx:'metal'},shed:{r:1.2,c:'#e5e6e3',st:'steel',sk:1,lu:0,bd:.8,sx:'metal'},pyr:{r:2.2,c:'#eeeeec',st:'white',sk:0,lu:0,bd:0},dome:{r:2.5,c:'#f0f0ee',st:'none',sk:0,lu:0,bd:0},
  truss:{r:2.4,c:'#f5f5f3',st:'white',sk:0,lu:0,bd:0,by:3,bw:12,rg:1.4,lt:'rail',lc:'#fff0d6'},gablegl:{r:2,c:'#f2f2f0',st:'white',sk:0,lu:0,bd:0,by:2.6,bw:10,pm:'glass'},
  vault:{r:2.6,c:'#e8e8e6',st:'wood',sc:'#b8893f',by:2.4,bw:10,pm:'glass'},vaultp:{r:2.6,c:'#f0ece4',st:'steel',tx:'wood',by:1.6,bw:9},
  coffer:{r:.6,c:'#c6c9c4',st:'none',tx:'concrete',by:2.4,bw:11,bd:.3,lt:'rail',lc:'#fff0d6'},lantern:{r:.7,c:'#f6f6f4',st:'white',by:2.6,bw:10}};
const defStC=R=>R.st==='wood'?'#8a6a49':R.st==='white'?R.c:'#1b1d20';
/* Raccord mur / toit réglable (S.roof.jt, S.roof.jc). Sans réglage : trait fin de couleur #8f8c86, quel que soit le toit.
   jt : 'ombre' (joint de 1,5 cm et ombre douce), 'corniere' (4 cm et ombre douce), 'fin' (trait de 6 mm, sans ombre), 'aucun'. */
const RJT={ombre:{g:.015,o:-.006,ombre:1},corniere:{g:.04,o:-.04,ombre:1},fin:{g:.006,o:-.003,ombre:0},aucun:{g:0,o:0,ombre:0}};
function raccordDefaut(R){R=R||{};return {jt:RJT[R.jt]?R.jt:'fin',jc:/^#[0-9a-f]{6}$/i.test(R.jc||'')?R.jc:'#8f8c86'}}
/* repère commun du toit : contour, hauteurs, axe long (u) et axe court (v), entraxe et place des poutres (ub) */
function repereToit(R){let pts=SALLE.geo.pts;if(S.solid&&SALLE.geo.H){const a=[].concat(...SALLE.geo.H),{x0,x1,z0,z1}=bboxOf(a);pts=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]}
  const {x0,x1,z0,z1}=bboxOf(pts),rise=Math.max(.2,+R.r||1.5),band=Math.max(0,+R.bd||0),y0=SALLE.hauteur+band;
  const along=(x1-x0)>=(z1-z0),W=(u,v)=>along?[u,v]:[v,u],Pu=pts.map(p=>along?[p[0],p[1]]:[p[1],p[0]]),Pv=Pu.map(p=>[p[1],p[0]]),us=Pu.map(p=>p[0]),vs=Pu.map(p=>p[1]),
    umin=Math.min(...us),umax=Math.max(...us),vmin=Math.min(...vs),vmax=Math.max(...vs),vc=(vmin+vmax)/2,T=(vmax-vmin)/2||1;
  const Yg=v=>y0+rise*(1-Math.abs(v-vc)/T),Ys=v=>y0+rise*(v-vmin)/(vmax-vmin||1),bay=Math.max(.6,+R.by||2.6),u0=umin+(((umax-umin)%bay)||bay)/2,ub=[];for(let u=u0;u<umax-.2;u+=bay)ub.push(u);
  return {pts,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,rise,band,y0,along,W,Pu,Pv,umin,umax,vmin,vmax,vc,T,Yg,Ys,bay,ub,bw:Math.max(.03,(+R.bw||11)/100)}}
/* caissons : côté (cs), largeur des nervures (rb), profondeur (dp), premier coin (uA, vA) et milieu de ceux qui sont dans la salle */
function caissonsToit({R,rise,bw,umin,umax,vmin,vmax,W,inP}){const cs=Math.max(1.2,+R.by||2.4),nU=Math.ceil((umax-umin)/cs),nV=Math.ceil((vmax-vmin)/cs),uA=umin+((umax-umin)-nU*cs)/2,vA=vmin+((vmax-vmin)-nV*cs)/2,centres=[];
  for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const cu=uA+(i+.5)*cs,cv=vA+(j+.5)*cs,w=W(cu,cv);if(inP(w[0],w[1]))centres.push([cu,cv])}
  return {cs,rb:Math.max(.2,bw*3),dp:Math.max(.25,rise),nU,nV,uA,vA,centres}}
/* Toit : une seule fonction, toujours appelée par ce nom ; ses étapes sont ci-dessous, dans l'ordre.
   Chaque section du logiciel fournit la sienne (TOIT.x = …). Une étape absente est sautée ; une étape en panne est signalée et n'arrête pas les suivantes. */
function buildRoof(){const T=TOIT,avant=new Set(scene.materials),etape=(n,...a)=>{try{return T[n]&&T[n](...a)}catch(e){signale('toit, étape « '+n+' »',e)}};
  etape('ancienneForme');            /* formes retirées du menu → leur équivalent */
  if(!etape('detaille'))toitDeBase();/* modèles détaillés (cat*), sinon formes simples */
  etape('projecteurs');              /* rails : deux projecteurs par tableau */
  etape('reglagesHalle');            /* panneau : réglages de la halle */
  etape('reglages');                 /* panneau : réglages utiles à la forme choisie */
  etape('jour');                     /* lumière des verrières */
  etape('details');                  /* boulons, tirants, caissons */
  etape('matieres',avant);           /* libère les matières créées pour rien */
  etape('finitions')}                /* toits proposés, raccord des murs, linteau, positions figées */
/* réglages du toit affichés dans le panneau ; v96 : le champ en cours de saisie n'est pas réécrit */
function champsToit({R}){const _ae=document.activeElement,$=id=>{const e=document.getElementById(id);return e&&e===_ae?{}:e};$('rft').value=R.t;$('rfr').value=R.r;$('rfc').value=R.c;$('rfs').value=R.st;$('rfk').checked=!!R.sk;$('rfl').checked=!!R.lu;$('rfb').value=R.bd;$('rfsc').value=R.sc||defStC(R);$('rtx').value=R.tx;$('rsx').value=R.sx;$('rlt').value=R.lt;$('rlc').value=R.lc;$('rby').value=R.by;$('rbw').value=R.bw;$('rpm').value=R.pm;$('rrg').value=R.rg;if($('rlo'))$('rlo').checked=R.lt!=='none';if($('rrc'))$('rrc').value=R.rc||'#1c1d20';if($('rfm'))$('rfm').value=R.fc||FERRURE;if($('rep'))$('rep').value=R.ep??.3}
/* cadre d'un seul tenant le long d'un contour, coupé d'onglet dans les angles : de o (dehors) à i (dedans), entre y0 et y1 */
function cadreRive(P,o,i,y0,y1,mat,add){add(ctSlab(o?ctOff(P,o):P,[ctOff(P,-i)],y0,y1,mat)).name='cadre'}
function toitDeBase(){viderToit(m=>m._commun);const R=Object.assign({t:'none',r:1.5,c:'#e8e8e6',st:'none',sk:0,lu:0,bd:0,tx:'plaster',sx:'none',lt:'none',lc:'#f4f8ff',by:2.6,bw:11,pm:'solid',rg:0},S.roof||{});
  /* v96 : le champ en cours de saisie n'est plus réécrit pendant qu'on tape (taper « 0, » effaçait la virgule avant le « 1 ») */
  if($('rft')){champsToit({R})}
  if(!SALLE.geo||R.t==='none')return;
  const {pts,x0,x1,z0,z1,cx,cz,rise,band,y0,along,W,Pu,Pv,umin,umax,vmin,vmax,vc,T,Yg,Ys,bay,ub,bw}=repereToit(R);
  const add=m=>{m.isPickable=false;/* v89 : seules les grandes surfaces reçoivent l'ombre (les poutres fines en « dents de scie » scintillaient) */m.receiveShadows=m.name==='roof';roofN.push(m);return m},C3=c=>BABYLON.Color3.FromHexString(c);
  /* v88 : matières de toit physiques (PBR) : le blanc est ramené à celui d'une vraie peinture (~84 %), le noir à un acier laqué gris anthracite ; très peu d'auto-éclairage, pour que poutres et panneaux prennent la lumière et l'ombre */
  const matS=(c,e)=>{const C=C3(c),L=.2126*C.r+.7152*C.g+.0722*C.b,k=L>.84?.84/L:1,f=v=>Math.min(1,Math.max(.15,v*k)),hx=new BABYLON.Color3(f(C.r),f(C.g),f(C.b)).toHexString(),q=pbr(hx,L<.3?.7:.8,0);
    q.emissiveColor=C3(hx).scale(e*.22);/* v89 : opaque forcé, plus de lumières prises en compte, anti-crénelage des reflets (scintillement des fines pièces) */q.maxSimultaneousLights=12;q.transparencyMode=0;q.alpha=1;q.enableSpecularAntiAliasing=true;
    Object.defineProperty(q,'diffuseTexture',{get(){return q.albedoTexture},set(v){q.albedoTexture=v},configurable:true});Object.defineProperty(q,'diffuseColor',{get(){return q.albedoColor},set(v){q.albedoColor=v},configurable:true});return q};
  const texFor=(k,img)=>{if(k==='img'&&img)return new BABYLON.Texture(img,scene);if(k==='murblanc')return new BABYLON.Texture(MURB,scene);if(PRE[k]){const q=PC[k]||(PC[k]=PRE[k]());return TT(q[0])}return null};
  const stC=R.sc||defStC(R),mS=matS(stC,R.st==='steel'?.25:.45),mP=matS(R.c,/* plafond plat : blanc de galerie, pas gris */(R.t==='flat'||R.t==='light'||R.t==='lantern')?2.35:(R.lt&&R.lt!=='none')?1.8:1.5);/* v89 : le plafond garde une lumière propre (renvoyée par la salle et par les luminaires), il ne se confond plus avec le ciel *//* v88 : sous une verrière ou des lucarnes, la structure projette son ombre dans la salle */mS._cs=R.pm==='glass'||!!R.sk||['glass','gablegl','vault','lantern'].includes(R.t);setTimeout(()=>{try{sunList()}catch(_){signale('toit',_)}},0);mP.backFaceCulling=false;mP.twoSidedLighting=true;
  {const tp=texFor(R.tx,R.ti),ts=texFor(R.sx,R.si);if(tp)mP.diffuseTexture=tp;if(ts)mS.diffuseTexture=ts}
  const mL=new BABYLON.StandardMaterial('rl',scene);mL.disableLighting=true;mL.emissiveColor=new BABYLON.Color3(1,1,1);mL.backFaceCulling=false;
  /* v90 : verre dépoli à petits carreaux (comme les verrières des photos) : vitrage laiteux lumineux, meneaux de la couleur de la structure */
  let GT=null;const frost=(m,uni)=>{const cle=uni?'uni':'carreaux';GT=GT||{};if(!GT[cle]){const c=cnv(256,256),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#eef5fd');gr.addColorStop(1,'#dbe9f8');g.fillStyle=gr;g.fillRect(0,0,256,256);if(!uni){g.fillStyle=C3(stC).toHexString();for(let k=0;k<=4;k++)g.fillRect(k*64-1,0,2,256);for(let k=0;k<=2;k++)g.fillRect(0,k*128-2,256,4);}GT[cle]=c.toDataURL()}
    /* une texture par matière : partagée, elle était détruite avec la matière inutilisée et la verrière restait grise */
    const tv=new BABYLON.Texture(GT[uni?'uni':'carreaux'],scene);tv.anisotropicFilteringLevel=8;
    /* le vitrage est lumineux par lui-même : éclairé par la salle, il virait au gris et se tachait de noir */
    m.disableLighting=true;m.emissiveTexture=tv;m.diffuseTexture=null;m.alpha=1;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(.02,.02,.03);return m};
  const mG=VERRES.toit('panneau');frost(mG);const mPn=R.pm==='glass'?mG:mP;
  const inP=(x,z)=>ptIn(x,z,pts);
  const beam=(A,B,w,hh,mat)=>{const a=V(A[0],A[1],A[2]),b=V(B[0],B[1],B[2]),len=BABYLON.Vector3.Distance(a,b);if(len<.05)return;const bx=Box({width:w,height:hh,depth:len});bx.position=a.add(b).scale(.5);bx.lookAt(b);bx.material=mat;add(bx)};
  /* poutre principale : profilé H en acier, pièce pleine en bois ou peinte */
  const arba=(A,B,w,hh,mat)=>{const L=R.st==='steel'?ctProfil(V(...A),V(...B),w*1.15,hh,V(0,1,0)):[],m=L.length&&BABYLON.Mesh.MergeMeshes(L,true,true);if(!m)return beam(A,B,w,hh,mat);m.material=mat;add(m)};
  const P3=(u,v,y)=>{const w=W(u,v);return [w[0],y,w[1]]};
  const isG=['gable','truss','gablegl'].includes(R.t),isV=R.t==='vault'||R.t==='vaultp';
  /* bandeau vitré périphérique (lumière blanche, meneaux) */
  const mSky=new BABYLON.StandardMaterial('rgl',scene);mSky.disableLighting=true;mSky.emissiveColor=new BABYLON.Color3(.97,.98,1);mSky.backFaceCulling=false;
  const glaze=(Pl,ya,yb,sp,appui=.03)=>{const hb=yb-ya;Pl.forEach((p,i)=>{const q=Pl[(i+1)%Pl.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)return;const ps=[p[0],ya,p[1],q[0],ya,q[1],q[0],yb,q[1],p[0],yb,p[1]],vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('rgb',scene);vd.positions=ps;vd.indices=[0,1,2,0,2,3];vd.normals=[0,1,0,0,1,0,0,1,0,0,1,0];vd.applyToMesh(m);m.material=mSky;add(m);
      const n=Math.max(1,Math.round(L/sp));for(let k=0;k<=n;k++){const t=k/n,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,b=Box({width:.035,height:hb,depth:.035});b.position.set(x,ya+hb/2,z);b.material=mS;add(b)}
      });
    /* appui et traverse haute, d'un seul tenant */
    cadreRive(Pl,.03,appui,ya-.012,ya+.035,mS,add);cadreRive(Pl,.03,.03,yb-.045,yb-.002,mS,add)};
  if(band>0)glaze(pts,SALLE.hauteur,y0,1.4,.12);
  const flatT=R.t==='flat'||R.t==='light'||R.t==='glass';
  const lignes={u:[],v:[],sousArba:bw*.9+.08,sousPanne:.1},occupe=[];
  const ctx={lignes,occupe,C3,P3,Pu,Pv,R,T,W,Yg,Ys,add,along,band,bay,beam,arba,bw,cx,cz,frost,glaze,inP,isG,isV,mL,mP,mPn,mS,mSky,matS,pts,rise,ub,umax,umin,vc,vmax,vmin,x0,x1,y0,z0,z1};
  if(R.t==='coffer')ctx.caissons=caissonsToit(ctx);
  if(flatT){toitPlat(ctx)}
  else if(isG||R.t==='shed'){toitPentes(ctx)}
  else if(isV){toitVoute(ctx)}
  else if(R.t==='coffer'){toitCaissons(ctx)}
  else if(R.t==='lantern'){toitLanterne(ctx)}
  else if(R.t==='pyr'||R.t==='dome'){toitPointe(ctx)}
  /* bandeau vitré : chaque poutre repose sur un potelet, lui-même posé sur le mur */
  if(band>0&&(R.st!=='none'||R.t==='truss')&&(isG||isV||R.t==='shed'||R.t==='flat'||R.t==='light')){const sous=v=>isG?Yg(v)-lignes.sousArba:R.t==='shed'?Ys(v)-lignes.sousArba:isV?y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2))-lignes.sousArba:y0-.245,l=Math.max(.06,Math.min(.14,bw));
    for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>[[a,1],[b,-1]].forEach(([m,e])=>{const v=m+e*(l/2+.005),yh=sous(v)+.03;if(yh-SALLE.hauteur<.1)return;beam(P3(u,v,SALLE.hauteur),P3(u,v,yh),l,l,mS);const w=W(l*1.7,l+.02);[SALLE.hauteur+.045,yh-.04].forEach(y=>{const c=P3(u,v,y),p=Box({width:Math.abs(w[0]),height:.014,depth:Math.abs(w[1])});p.position.set(...c);p.material=mS;add(p)})}))}
  /* v99 : le toit a une épaisseur (dalle) qui vient se poser sur l'épaisseur des murs : dessous sur le haut des murs, chant extérieur, dessus */
  {const th=Math.max(0,+(R.ep??.3));if(th>0&&(flatT||R.t==='coffer'||R.t==='lantern')){dalleToit({R,add,inP,matS,pts,th,y0})}}
  /* ===== Éclairage : néons, spots encastrés, rails de spots (émissifs + halo lumineux) ===== */
  if(R.lt==='gorge'||R.lt==='lignes'){lumiereLineaire(R.lt,pts,y0,add,R.lc)}
  else if(R.lt&&R.lt!=='none'){reglerLuminaires({lt:R.lt,lc:teinteToit(R.lc,'#f4f8ff'),rc:R.rc});const Y=isG?Yg:R.t==='shed'?Ys:isV?v=>y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2)):null;luminaires(pts,add,supportsToit({...ctx,Y,...ctx.caissons,yl:y0+Math.max(.3,rise)}))}
}

/* ===== 21. v165 : onglet Toit — formes retirées (pyramide, dôme, voûte nervurée) et réglages affichés selon la forme choisie ===== */
{const g=$,sel=g('rft');if(sel&&!g('rfdesc')){
  const OLD={pyr:'gable',dome:'vault',vaultp:'vault'};['pyr','dome','vaultp'].forEach(v=>{const o=sel.querySelector('option[value="'+v+'"]');if(o)o.remove()});
  /* ordre logique des formes */
  const ORD=[['none'],['flat'],['light'],['coffer'],['cat'],['catoct'],['catpuits'],['catbeton'],['cattreillis'],['lantern'],['glass'],['gablegl'],['vault'],['truss'],['gable'],['shed'],['cathall']];
  {const os=[...sel.options];ORD.forEach(([v])=>{const o=os.find(q=>q.value===v);if(o)sel.appendChild(o)});os.forEach(o=>{if(!ORD.some(([v])=>v===o.value))sel.appendChild(o)})}
  const DESC={none:'Pas de toit : la salle est à ciel ouvert.',flat:'Plafond plat en plâtre, avec poutres et lucarnes en option.',light:'Plafond plat avec luminaires encastrés.',glass:'Plafond entièrement vitré, à petits carreaux dépolis sur une grille d’acier.',
    gable:'Toit à deux pentes en bac acier sur fermes métalliques, avec tirants.',shed:'Toit à une seule pente sur poutres métalliques.',truss:'Fermes en bois peint en blanc, assemblées par des platines boulonnées.',gablegl:'Deux pentes entièrement vitrées sur fermes légères.',
    vault:'Voûte en berceau vitrée, arcs et tirants.',coffer:'Caissons en béton, chaque caisson est un puits de lumière.',lantern:'Lanterneau central vitré au-dessus d’un plafond plat.',
    cat:'Plafond de galerie à puits de lumière (modèle détaillé).',catoct:'Plafond à lanterneau octogonal (modèle détaillé).',catpuits:'Grande verrière au fond d’un puits de lumière, comme dans les musées (modèle détaillé).',catbeton:'Plafond blanc traversé de poutres en béton coffré, avec une gorge de lumière chaude (modèle détaillé).',cattreillis:'Fermes blanches à treillis sous une dalle en béton (modèle détaillé).',cathall:'Halle à charpente métallique (modèle détaillé, réglages ci-dessous).'};
  const L=id=>{const e=g(id);return e&&(e.closest('label')||e)};
  const card=sel.closest('.cd2'),h4=card.querySelector('h4');if(h4)h4.lastChild&&h4.lastChild.nodeType===3?h4.lastChild.nodeValue='Forme du toit':0;
  const ds=document.createElement('p');ds.id='rfdesc';ds.style.cssText='margin:-2px 0 4px;font-size:12.5px;line-height:1.4;color:#666';L('rft').after(ds);
  const grp=(id,t,ids)=>{const d=document.createElement('div');d.className='rfg';d.id=id;d.innerHTML='<b>'+t+'</b>';ids.forEach(i=>{const l=L(i);if(l)d.appendChild(l)});return d};
  const after=g('hlop')||ds;const G=[grp('rfg1','Dimensions',['rfr','rep','rfb']),grp('rfg2','Structure',['rfs','rfsc','rby','rbw']),grp('rfg3','Lumière du jour',['rfk','rrg','rpm','rlj']),grp('rfg4','Plafond',['rfc','rfl']),grp('rfg5','Raccord des murs',['rjt','rjc'])];
  let at=after;G.forEach(d=>{at.after(d);at=d});
  /* la case « Barres de spots » faisait doublon avec « Éclairage du toit » ; la couleur des rails rejoint l'éclairage */
  if(L('rlo'))L('rlo').style.setProperty('display','none','important');const lc=L('rlc');if(L('rrc')&&lc)lc.after(L('rrc'));
  const lbl=(id,t)=>{const l=L(id);if(!l)return;const n=[...l.childNodes].find(c=>c.nodeType===3&&c.nodeValue.trim());if(n)n.nodeValue=t};
  const CL=['flat','light','glass','gable','shed','truss','gablegl','vault','coffer','lantern'],IN=(t,a)=>a.includes(t),DS=(e,on,v)=>{if(!e)return;e.hidden=!on;if(on){if(v)e.style.setProperty('display',v);else e.style.removeProperty('display')}else e.style.setProperty('display','none','important')},show=(id,on)=>DS(L(id),on);
  window.rfVis=function(){reglagesPlafond();const R=S.roof||{},t=R.t||'none',cl=IN(t,CL),st=R.st||'none',strOn=IN(t,['flat','light','gable','shed','gablegl','vault']),
      strVis=IN(t,['glass','truss','lantern'])||(strOn&&st!=='none')||(cl&&(+R.bd||0)>0),pmOn=IN(t,['flat','light','gable','shed','truss','gablegl','vault']);
    ds.textContent=DESC[t]||'';DS(g('hlop'),t==='cathall','flex');
    show('rfr',IN(t,['gable','shed','truss','gablegl','vault','coffer','lantern']));show('rep',IN(t,['flat','light','glass','coffer','lantern']));show('rfb',cl);
    show('rfs',strOn);show('rfsc',strVis);show('rby',IN(t,['gable','shed','truss','gablegl','vault','coffer'])||(IN(t,['flat','light'])&&(st!=='none'||R.sk)));show('rbw',IN(t,['gable','shed','truss','gablegl','vault','coffer']));
    show('rfk',IN(t,['flat','light','gable','shed','truss','gablegl']));show('rrg',IN(t,['gable','truss','gablegl']));show('rpm',pmOn);show('rlj',laisseJour(R));g('rlj').value=Math.round(100*(+R.lj||0));show('rfc',cl&&!(pmOn&&R.pm==='glass'));show('rfl',IN(t,['flat','light']));{const J=raccordDefaut(R);g('rjt').value=J.jt;g('rjc').value=J.jc;show('rjt',t!=='none');show('rjc',t!=='none'&&J.jt!=='aucun')}
    lbl('rfr',t==='lantern'?'Hauteur du lanterneau (m)':t==='coffer'?'Profondeur des caissons (m)':t==='vault'?'Hauteur de la voûte (m)':'Hauteur de pente (m)');
    lbl('rby',t==='coffer'?'Taille des caissons (m)':IN(t,['flat','light'])?'Entraxe des poutres (m)':'Entraxe des fermes (m)');lbl('rbw',t==='coffer'?'Section des nervures (cm)':'Section des poutres (cm)');lbl('rfc',t==='glass'?'Couleur de la grille':'Couleur du plafond');lbl('rpm','Couverture');lbl('rtx','Texture du plafond');lbl('rsx','Texture de la structure');{const o=g('rpm');if(o){o.options[0].text='Opaque';if(o.options[1])o.options[1].text='Vitrée'}}
    G.forEach(d=>{d.hidden=![...d.querySelectorAll('label')].some(l=>!l.hidden)});
    /* textures : seulement ce qui existe sur la forme choisie */
    const tc=g('rtx')&&g('rtx').closest('.cd2');DS(tc,cl);
    const pnl=cl&&t!=='glass'&&!(pmOn&&R.pm==='glass');show('rtx',pnl);show('rtxi',pnl&&R.tx==='img');show('rsx',strVis);show('rsxi',strVis&&R.sx==='img');
    /* éclairage */
    const lt=g('rlt')&&g('rlt').closest('.cd2');DS(lt,t!=='none');const lv=R.lt==null?(/^cat/.test(t)?'rail':'none'):R.lt;
    show('rlc',lv!=='none');{/* les lignes ont besoin d'un plafond plat */const o=g('rlt').querySelector('[value=lignes]');if(o)o.hidden=o.disabled=!IN(t,['flat','light','lantern','cat','catoct','catpuits'])&&lv!=='lignes'}show('rrc',cl&&(lv==='rail'||lv==='galerie'));show('rlx',lv!=='none')};
  TOIT.ancienneForme=()=>{const R=S.roof;if(R&&OLD[R.t])S.roof=Object.assign({},R,{t:OLD[R.t]},ROOFPRE[OLD[R.t]]||{})};TOIT.reglages=()=>rfVis();
  ['rtx','rsx','rlt','rfs','rpm','rfk','rfb','rjt'].forEach(id=>{const e=g(id);if(e){e.addEventListener('change',()=>setTimeout(rfVis,0));e.addEventListener('input',()=>setTimeout(rfVis,0))}});
  try{rfVis()}catch(e){signale('toit',e)}}}

/* ===== 22. v165 : toits plus réalistes — bac acier nervuré, tirants et platines boulonnées, gorges d'ombre, caissons à lèvres, voûte à tirants ===== */
{/* texture « bac acier nervuré » (sous-face des couvertures industrielles) */
  PRE.bac=()=>{const S=256,a=cnv(S,S),x=a.getContext('2d'),hm=cnv(S,S),y=hm.getContext('2d');for(let i=0;i<S;i++){const p=(i%32)/32,rib=p<.22?Math.sin(p/.22*Math.PI):0,v=Math.round(226+rib*22-(p>.22&&p<.26?14:0));x.fillStyle='rgb('+v+','+v+','+(v+2)+')';x.fillRect(i,0,1,S);const hv=Math.round(rib*255);y.fillStyle='rgb('+hv+','+hv+','+hv+')';y.fillRect(i,0,1,S)}
    for(let k=0;k<900;k++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.03)+')';x.fillRect(Math.random()*S,Math.random()*S,1,4+Math.random()*10)}return [a,hm]};
  {const o=document.getElementById('rtx');if(o&&!o.querySelector('option[value=bac]')){const q=document.createElement('option');q.value='bac';q.textContent='Bac acier nervuré';o.insertBefore(q,o.options[1]||null)}}
  ROOFPRE.gable=Object.assign({},ROOFPRE.gable,{tx:'bac'});ROOFPRE.shed=Object.assign({},ROOFPRE.shed,{tx:'bac'});
  const DET=['flat','light','glass','gable','shed','truss','gablegl','vault','coffer','lantern'];
  TOIT.details=()=>roofDetails();
  let MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
  function roofDetails(){MC={};const R=Object.assign({t:'none',r:1.5,st:'none',bd:0,by:2.6,bw:11,pm:'solid',rg:0},S.roof||{});if(!GE||!DET.includes(R.t))return;
    let pts=GE.pts;if(S.solid&&GE.H){const a=[].concat(...GE.H),xs=a.map(p=>p[0]),zs=a.map(p=>p[1]);pts=[[Math.min(...xs),Math.min(...zs)],[Math.max(...xs),Math.min(...zs)],[Math.max(...xs),Math.max(...zs)],[Math.min(...xs),Math.max(...zs)]]}
    const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),rise=Math.max(.2,+R.r||1.5),band=Math.max(0,+R.bd||0),y0=h+band;
    const along=(x1-x0)>=(z1-z0),W=(u,v)=>along?[u,v]:[v,u],Pu=pts.map(p=>along?[p[0],p[1]]:[p[1],p[0]]),Pv=Pu.map(p=>[p[1],p[0]]),us=Pu.map(p=>p[0]),vs=Pu.map(p=>p[1]),umin=Math.min(...us),umax=Math.max(...us),vmin=Math.min(...vs),vmax=Math.max(...vs),vc=(vmin+vmax)/2,T=(vmax-vmin)/2||1;
    const inP=(x,z)=>ptIn(x,z,pts);
    const Yg=v=>y0+rise*(1-Math.abs(v-vc)/T),Ys=v=>y0+rise*(v-vmin)/(vmax-vmin||1),bay=Math.max(.6,+R.by||2.6),u0=umin+(((umax-umin)%bay)||bay)/2,ub=[];for(let u=u0;u<umax-.2;u+=bay)ub.push(u);
    const P3=(u,v,y)=>{const w=W(u,v);return V(w[0],y,w[1])},bw=Math.max(.03,(+R.bw||11)/100),add=m=>{m.isPickable=false;roofN.push(m);return m};
    const stC=R.sc||defStC(R),steel=mat('dsteel'+stC,()=>{const C=BABYLON.Color3.FromHexString(stC),L=.2126*C.r+.7152*C.g+.0722*C.b,q=pbr(L>.6?'#2a2c30':stC,.42,.85);q.maxSimultaneousLights=12;return q}),
      blk=mat('dblk',()=>{const q=pbr('#1d1f22',.45,.8);q.maxSimultaneousLights=12;return q});
    const rod=(a,b,r,m)=>{const L=BABYLON.Vector3.Distance(a,b);if(L<.03)return;const c=BABYLON.MeshBuilder.CreateCylinder('rdet',{height:L,diameter:r*2,tessellation:10},scene);c.position=a.add(b).scale(.5);const d=b.subtract(a).normalize(),ax=BABYLON.Vector3.Cross(V(0,1,0),d),an=Math.acos(Math.max(-1,Math.min(1,d.y)));if(ax.length()>1e-6)c.rotationQuaternion=BABYLON.Quaternion.RotationAxis(ax.normalize(),an);c.material=m||blk;add(c)};
    const box=(p,sx,sy,sz,m,ry)=>{const b=BABYLON.MeshBuilder.CreateBox('rdet',{width:sx,height:sy,depth:sz},scene);b.position=p;if(ry)b.rotation.y=ry;b.material=m||blk;add(b);return b};
    /* platine boulonnée vue des deux côtés d'une ferme (plan de la ferme : axe u constant) */
    const bolts=(c,s)=>{const d=bw*.5+.02;[-1,1].forEach(k=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const w=W(k*d,a*s*.3),p=V(c.x+w[0],c.y+b*s*.3,c.z+w[1]),q=W(k*(d+.015),a*s*.3),p2=V(c.x+q[0],c.y+b*s*.3,c.z+q[1]);rod(p,p2,.011,steel)}))};
    /* 1. bac acier : relief des nervures, orienté dans le sens de la pente */
    if(R.tx==='bac')roofN.forEach(m=>{if(m.name!=='roof'||!m.material)return;const mt=m.material;try{const t=mt.albedoTexture||mt.diffuseTexture;if(t&&!t._bac){t._bac=1;t.uScale=t.vScale=1;if(!along)t.wAng=Math.PI/2}
      if(!mt.bumpTexture&&PRE.bac){const q=PC.bac||(PC.bac=PRE.bac());const n=TT(nrm(q[1],2.2));n.level=.9;if(!along)n.wAng=Math.PI/2;mt.bumpTexture=n}}catch(e){signale('relief de la couverture',e)}});
    /* 2. deux pentes : tirants d'acier entre les pieds de ferme + suspente au faîtage + platines boulonnées au faîtage et aux appuis */
    if((R.t==='gable'||R.t==='gablegl')&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const yt=y0+.16,A=P3(u,a+.15,yt),B=P3(u,b-.15,yt);rod(A,B,.012);rod(P3(u,vc,yt),P3(u,vc,Yg(vc)-.2),.009);box(P3(u,vc,yt),.06,.06,.06,blk);
        const pl=(v,y)=>{const c=P3(u,v,y);box(c,along?.014:.3,.3,along?.3:.014,blk)};pl(vc,Yg(vc)-.14);pl(a+.08,Yg(a+.08)-.12);pl(b-.08,Yg(b-.08)-.12);bolts(P3(u,vc,Yg(vc)-.14),.3)})}
    if(R.t==='shed'&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{box(P3(u,a+.08,Ys(a+.08)-.12),along?.014:.28,.28,along?.28:.014,blk);box(P3(u,b-.08,Ys(b-.08)-.12),along?.014:.28,.28,along?.28:.014,blk)})}
    /* 3. fermes bois blanches : platines d'acier noir boulonnées à chaque nœud (faîtage, entrait, pieds) */
    if(R.t==='truss'){const yt=.42,ty=y0+rise*yt-.1;for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const t1=Math.max(a,vc-T*(1-yt)),t2=Math.min(b,vc+T*(1-yt));
        [[vc,Yg(vc)-.16,.36],[vc,ty,.3],[t1+.06,ty,.28],[t2-.06,ty,.28],[a+.1,Yg(a+.1)-.1,.3],[b-.1,Yg(b-.1)-.1,.3]].forEach(([v,y,s])=>{const c=P3(u,v,y),a=s*.55,clair=mat('dtr'+stC,()=>{const q=pbr(stC,.55,.1);q.maxSimultaneousLights=12;return q});box(c,along?bw+.014:a,a,along?a:bw+.014,clair);bolts(c,a)})})}
    /* 4. voûte : tirants aux naissances des arcs, avec ridoir, et longrines de rive */
    if(R.t==='vault'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{const y=y0+.06,A=P3(u,a+.12,y),B=P3(u,b-.12,y);rod(A,B,.011);box(P3(u,(a+b)/2,y),along?.05:.22,.05,along?.22:.05,blk);box(P3(u,a+.1,y0+.05),.16,.16,.16,steel);box(P3(u,b-.1,y0+.05),.16,.16,.16,steel)});
      [vmin+.12,vmax-.12].forEach(v=>coupeP(Pv,v).forEach(([a,b])=>{const A=P3(a,v,y0+.05),B=P3(b,v,y0+.05),L=BABYLON.Vector3.Distance(A,B);box(A.add(B).scale(.5),along?L:.14,.14,along?.14:L,steel)}))}
    /* 6. caissons : lèvre biseautée autour de chaque puits de lumière et diffuseur dépoli */
    if(R.t==='coffer'){const cs=Math.max(1.2,+R.by||2.4),rb=Math.max(.2,bw*3),dp=Math.max(.25,rise),yt=y0+dp,nU=Math.ceil((umax-umin)/cs),nV=Math.ceil((vmax-vmin)/cs),uA=umin+((umax-umin)-nU*cs)/2,vA=vmin+((vmax-vmin)-nV*cs)/2,
        lip=mat('dlip',()=>{const q=pbr('#bfc2bd',.85,0);q.maxSimultaneousLights=12;return q});
      for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const cu=uA+(i+.5)*cs,cv=vA+(j+.5)*cs,w=W(cu,cv);if(!inP(w[0],w[1]))continue;const ht=(cs/2-rb/2)*.55;
        [[0,-ht],[0,ht]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?ht*2+.08:.05,.06,along?.05:ht*2+.08,lip));[[-ht,0],[ht,0]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?.05:ht*2+.08,.06,along?ht*2+.08:.05,lip))}}
    try{sunList()}catch(e){signale('ombres',e)}}
  setTimeout(()=>{try{buildRoof()}catch(e){signale('toit',e)}},0)}

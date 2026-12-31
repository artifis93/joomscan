/* ===== 40. Grandes photos : la mémoire suit la distance, sans changer l'image =====
   Une texture contient l'image et ses niveaux réduits de moitié en moitié (mipmaps). De loin, la carte graphique ne lit que les
   petits niveaux : les grands occupent la mémoire pour rien (41 Mo pour une photo de 3200 × 2400). Ici on retire les niveaux
   qui ne peuvent pas être lus de là où l'on est. Les niveaux gardés sont recopiés tels quels, dans la carte graphique : aucune image
   n'est refabriquée. En s'approchant (ou en partant vers une œuvre), l'original est relu à l'avance, puis échangé en une fois.
   Niveau n = n moitiés retirées ; 0 = pleine définition.
   it.niv, it.plein : niveau et taille d'origine, notés sur la texture interne de Babylon. */
{const gl=eng._gl,ACTIF=eng.webGLVersion>=2&&!!gl,MIN=512,COTE=1024;/* on garde au moins 512 px ; une image de moins de 1024 px n'est pas touchée */
 let gen=0,arret=!ACTIF;const charge=new Set(),echec=new Map();
 /* une taille qui ne se divise pas exactement (3200 × 2133) décale le mélange entre deux niveaux : on accepte 0,1 % au plus */
 const juste=(v,n)=>1-(v>>n)*2**n/v<=.001;
 const nMax=it=>{const [w,h]=it.plein,g=Math.max(w,h);let n=0;while((g>>(n+1))>=MIN&&juste(w,n+1)&&juste(h,n+1))n++;return g<COTE?0:n};
 /* pose une texture WebGL dans la texture interne it, à la place de la sienne ; Babylon remet ensuite ses réglages (bords, finesse) */
 const poser=(it,tex,n)=>{const old=it._hardwareTexture.underlyingResource;eng.unbindAllTextures();it._hardwareTexture.set(tex);if(old&&old!==tex)gl.deleteTexture(old);
   it._cachedWrapU=it._cachedWrapV=it._cachedWrapR=it._cachedAnisotropicFilteringLevel=null;it.niv=n;it.width=Math.max(1,it.plein[0]>>n);it.height=Math.max(1,it.plein[1]>>n);
   /* une texture réduite ne doit pas servir à un autre objet qui demanderait la même image : elle n'est plus retrouvable par son adresse */
   it._originalUrl=it.adr;it.url=n?'reduite:'+it.uniqueId:it.adr};
 /* copie les niveaux n et suivants de it dans une nouvelle texture ; null si la carte graphique refuse */
 const copier=(it,n)=>{const de=it.niv,W=Math.max(1,it.plein[0]>>n),H=Math.max(1,it.plein[1]>>n),nb=Math.floor(Math.log2(Math.max(W,H)))+1,src=it._hardwareTexture.underlyingResource;
   const fb=gl.createFramebuffer(),lu=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),t=gl.createTexture(),f=eng._getSamplingParameters(it.samplingMode,true);let bon=true;
   eng.unbindAllTextures();gl.bindTexture(gl.TEXTURE_2D,t);while(gl.getError()&&!gl.isContextLost());gl.texStorage2D(gl.TEXTURE_2D,nb,eng._getRGBABufferInternalSizedFormat(it.type,it.format,false),W,H);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f.mag);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f.min);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
   for(let i=0;i<nb&&bon;i++){gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,src,n-de+i);if(i===0)bon=gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
     if(bon)gl.copyTexSubImage2D(gl.TEXTURE_2D,i,0,0,0,0,Math.max(1,W>>i),Math.max(1,H>>i))}
   if(gl.getError())bon=false;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,lu);gl.deleteFramebuffer(fb);gl.bindTexture(gl.TEXTURE_2D,null);if(!bon){gl.deleteTexture(t);return null}return t};
 const reduire=(it,n)=>{const t=copier(it,n);if(t)poser(it,t,n);else if(!gl.isContextLost()){arret=true;console.warn('[Galerie3D] grandes photos : allègement impossible sur cet appareil')}};
 /* relit l'original et rend les niveaux manquants, jusqu'à n */
 const recharger=(it,n)=>{const g=gen,i=new Image;charge.add(it);BABYLON.Tools.SetCorsBehavior(it.adr,i);i.src=it.adr;
   i.decode().then(()=>{if(g!==gen||!it._hardwareTexture||!it.niv)return;const tmp=eng.createTexture(it.adr,false,it.invertY,null,it.samplingMode,null,null,i,null,it.format);
     tmp.niv=0;tmp.plein=[tmp.width,tmp.height];let t=null;if(tmp.width===it.plein[0]&&tmp.height===it.plein[1]){t=n?copier(tmp,n):tmp._hardwareTexture.underlyingResource;if(t&&!n)tmp._hardwareTexture.set(null)}
     tmp.dispose();if(t){poser(it,t,n);echec.delete(it)}else echec.set(it,performance.now())}).catch(e=>{if(g===gen){echec.set(it,performance.now());signale('photo non relue, nouvel essai dans 5 s',e)}}).finally(()=>charge.delete(it))};
 /* le plus petit niveau lisible à la distance d. À l'écran, un mètre vu à la distance d ne dépasse jamais f/(d·cos²θ) pixels, θ étant l'angle
    du coin de l'image : vrai quelle que soit la direction du regard. Le niveau n suffit tant qu'il a au moins autant de points ; 1,1 = marge */
 const optique=()=>{const T=Math.tan(Math.min(cam.fov,VISITE.champVoulu||cam.fov)/2),H=Math.max(eng.getRenderHeight(),$('c').clientHeight/BASE),a=eng.getAspectRatio(cam)||1.6;return 1.1*H/2/T*(1+T*T*(1+a*a))};
 const niveau=(dens,d,F)=>Math.max(0,Math.floor(Math.log2(dens*Math.max(.05,d)/F)));
 /* place la plus proche de l'œuvre, vue d'un point : distance à la boîte qui l'entoure */
 const dist=(b,x,y,z)=>Math.hypot(Math.max(b.minimumWorld.x-x,0,x-b.maximumWorld.x),Math.max(b.minimumWorld.y-y,0,y-b.maximumWorld.y),Math.max(b.minimumWorld.z-z,0,z-b.maximumWorld.z));
 const besoins=()=>{const F=optique(),c=cam.position,R=new Map();
   for(const k of EXPO.tableaux){const t=TX[k.id],it=t&&t._texture;if(!it||!it.isReady||!it._hardwareTexture||it._useSRGBBuffer||!it.url)continue;
     if(!it.plein){it.adr=it.url;it.plein=[it.width,it.height];it.niv=0;it.vu=0}
     let r=R.get(it);if(!r)R.set(it,r={it,nb:0,juste:99,vite:99,large:99});r.nb++;
     const m=k.wall>=0&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(q=>q.material&&q.material.albedoTexture===t);if(!m)continue;/* pas accrochée : invisible */
     m.computeWorldMatrix();const b=m.getBoundingInfo().boundingBox,s=k.sc||1,dens=Math.min(it.plein[0]/(k.w/100*s),it.plein[1]/(k.h/100*s));
     let d=dist(b,c.x,c.y,c.z);if(VISITE.but)d=Math.min(d,dist(b,VISITE.but.x,VISITE.hauteur||c.y,VISITE.but.z));
     r.juste=Math.min(r.juste,niveau(dens,d,F));r.vite=Math.min(r.vite,niveau(dens,d*.8,F));r.large=Math.min(r.large,niveau(dens,d*.65,F))}
   /* image partagée avec un autre objet (chant d'une œuvre ronde…) : pleine définition */
   for(const r of R.values()){const x=r.it._references>r.nb?0:nMax(r.it);r.vite=Math.min(r.vite,x);r.large=Math.min(r.large,x)}return [...R.values()]};
 /* juste : niveau suffisant ici même ; vite et large : le même calcul 20 % et 35 % plus près, pour relire avant d'en avoir besoin */
 /* un échange au plus par passage, pour ne pas faire sauter l'image. vite : à relire dès que ce niveau manque ; large : réduit seulement après 4 s sans besoin */
 const passage=()=>{if(arret||gl.isContextLost())return;const n=performance.now(),L=besoins();let fait=false;
   L.filter(r=>r.it.niv>r.vite&&!charge.has(r.it)&&!(n-echec.get(r.it)<5000)).sort((a,b)=>(b.it.niv-b.vite)-(a.it.niv-a.vite)).slice(0,Math.max(0,2-charge.size)).forEach(r=>recharger(r.it,r.vite?r.large:0));
   for(const r of L){const it=r.it;if(it.niv>=r.large){it.t0=0;continue}if(charge.has(it))continue;if(!it.t0)it.t0=n;if(!fait&&(!it.vu||n-it.t0>4000)){reduire(it,r.large);it.vu=1;it.t0=0;fait=true}}};
 let der=0;scene.onAfterRenderObservable.add(()=>{const n=performance.now();if(n-der<100)return;der=n;passage()});
 /* carte graphique réinitialisée par le système : Babylon relit les originaux, on repart de la pleine définition */
 eng.onContextLostObservable.add(()=>{gen++;charge.clear()});
 eng.onContextRestoredObservable.add(()=>{for(const id in TX){const it=TX[id]._texture;if(it&&it.plein){it.url=it.adr;it.niv=0;it.vu=0;it.width=it.plein[0];it.height=it.plein[1]}}});
 window._photos={passage,besoins,etat:()=>Object.keys(TX).map(id=>{const it=TX[id]._texture;return it&&it.plein?{id,n:it.niv,w:it.width,h:it.height,plein:it.plein,mo:it.width*it.height*4*4/3/1e6}:{id}}),
   arreter:v=>{arret=v||!ACTIF},charge,reduire,recharger}}

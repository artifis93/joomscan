/* -- 2. Chaises : contreplaqué de chêne naturel (veinage marqué, cernes, finition mate satinée) -- */
{try{const S2=1024,G=rzN(S2,5,2,1,30),N=rzN(S2,3,10),F=rzN(S2,2,3,1,4),cv=toC(S2,i=>{const x=i%S2,ring=.5+.5*Math.sin((x/S2)*90+G[i]*22+F[i]*10),f=.8+.22*G[i]+.06*N[i]-.1*Math.pow(ring,6);return [rzClamp(206*f),rzClamp(170*f),rzClamp(124*f)]});
  chW.albedoTexture=TT(cv,1,1);chW.bumpTexture=TT(nrm(toC(S2,i=>{const x=i%S2,v=128+60*Math.sin((x/S2)*90+G[i]*22+F[i]*10)+30*N[i];return [v,v,v]}),.8),1,1);chW.bumpTexture.level=.25;chW.roughness=.58;chW.metallic=0;chW.environmentIntensity=.6;chW.clearCoat.isEnabled=false;chW.specularIntensity=.6;
  if(!S.chW||S.chW==='#8a5a45')S.chW='#ffffff';chW.albedoColor=col(S.chW);chM.roughness=.35;chM.albedoColor=col('#141416')}catch(e){console.warn('[Galerie3D] chaise',e)}}
/* sélection d'un meuble : liseré bleu au sol au lieu du contour 3D (qui produisait des ellipses et des étoiles sous les pots) */
{const OFF=m=>{try{if(!m._noOL){Object.defineProperty(m,'renderOutline',{get:()=>false,set:()=>{},configurable:true});m._noOL=1}}catch(e){signale('contour',e)}};
  const SR={c:undefined,m:null};APRES.meubles.push(()=>{SR.c=undefined;chN.forEach(n=>n.getChildMeshes().forEach(OFF))});const ringM=()=>rzMat('selring',()=>{const m=new BABYLON.StandardMaterial('sr',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.2,.45,1);m.alpha=.9;return m});
  scene.onBeforeRenderObservable.add(()=>{const c=(typeof selC!=='undefined')?selC:null;if(c===SR.c&&(!SR.m||!SR.m.isDisposed()))return;SR.c=c;if(SR.m){SR.m.dispose();SR.m=null}if(!c||!c._n||c._n.isDisposed())return;
    let w=.55,d=.55;try{if(RZK&&RZK[c.k]){const D=RZD(c);w=D[0];d=D[1]}else if(c.k==='t'){w=c.tw;d=c.sh==='round'?c.tw:c.td}else if(c.k==='f'){w=.72;d=.8}}catch(e){signale('taille du meuble',e)}w+=.14;d+=.14;const t=.025,P=[];
    [[0,-d/2,w,t],[0,d/2,w,t],[-w/2,0,t,d],[w/2,0,t,d]].forEach(([x,z,a,b])=>{const k=Box({width:a,height:.004,depth:b},'selr');k.position.set(x,.006,z);P.push(k)});const m=BABYLON.Mesh.MergeMeshes(P,true,true);m.parent=c._n;m.material=ringM();m.isPickable=false;SR.m=m})}
/* -- 3. Ombres portées plus marquées en mode photo (le « soleil » zénithal pèse plus, l'ambiance un peu moins) -- */
function rzShadows(){try{lumiereJour();if(RZ.on){sun.intensity=.5;sunSG.setDarkness(.12);sunSG.contactHardeningLightSizeUVRatio=.08}else{sun.intensity=.22;sunSG.setDarkness(.65)}}catch(e){signale('lumière',e)}}
rzShadows();{const o=document.getElementById('rzon');if(o)o.addEventListener('change',()=>setTimeout(rzShadows,0))}

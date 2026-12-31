/* ===== 26. v170 : Murs › Texture « Image perso » — ouvre le choix du fichier (avant : ne faisait rien) ; annuler remet la texture précédente ; l'image garde ses proportions sur le mur ===== */
{const sel=document.getElementById('sft'),fi=document.getElementById('sff');if(sel&&fi&&!sel._ip){sel._ip=1;
  const curKs=()=>{try{return ks()}catch(_){return []}};
  sel.addEventListener('change',e=>{if(sel.value!=='')return;const K=curKs();if(!K.length)return;const s0=sf(K[0]);
    if(s0&&s0.img)return void e.stopImmediatePropagation();/* déjà une image : on la garde */
    e.stopImmediatePropagation();const prev=s0?(s0.t||'none'):'none';let done=false;
    const back=()=>{if(done)return;done=true;if(!K.some(k=>sf(k).img)){sel.value=prev;try{loadSurf()}catch(e){signale('surfaces',e)}}};
    fi.addEventListener('change',()=>{done=true},{once:true});fi.addEventListener('cancel',back,{once:true});
    addEventListener('focus',()=>setTimeout(()=>{if(!fi.files||!fi.files.length)setTimeout(back,600)},300),{once:true});
    fi.click()},true);
  /* proportions de l'image : sans échelle donnée, l'image couvre la hauteur du mur et se répète en largeur sans être déformée */
  APRES.surface.push(key=>{const s=sf(key);if(!s||!s.img||s.z||key==='f'||key==='d')return;const e=GE.E[key];if(!e)return;const m=wmat(key),t=m&&m.albedoTexture;if(!t)return;
      const L=e.wl||e.len+.2,H=typeof h!=='undefined'?h:3,fit=()=>{const z=t.getSize&&t.getSize();if(!z||!z.width||!z.height)return;const ar=z.width/z.height;t.uScale=Math.max(.05,(L/H)/ar);t.vScale=1;t.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE};
      if(t.isReady())fit();else t.onLoadObservable.addOnce(fit)})}}
/* ===== 27. v171 : animation d'ouverture — titre de l'exposition à la place de « Galerie 3D » (s'il y en a un) ===== */
APRES.titre.push(()=>{const l=$('ldr');if(l&&!l.classList.contains('out')&&window.__ldrTitle)window.__ldrTitle(S.title||'')});try{if(S.title)window.__ldrTitle&&window.__ldrTitle(S.title)}catch(e){signale('titre',e)}

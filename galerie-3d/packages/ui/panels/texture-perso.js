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
}}
/* ===== 27. v171 : animation d'ouverture — titre de l'exposition à la place de « Galerie 3D » (s'il y en a un) ===== */
APRES.titre.push(()=>{const l=$('ldr');if(l&&!l.classList.contains('out')&&window.__ldrTitle)window.__ldrTitle(S.title||'')});try{if(S.title)window.__ldrTitle&&window.__ldrTitle(S.title)}catch(e){signale('titre',e)}

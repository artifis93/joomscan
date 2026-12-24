/* ===== v38 : fauteuil tapissé paramétrable ===== */
const efF=()=>selC&&selC.k==='f'?selC:null;
function efLoad(){const c=efF();if(!c)return;const F=FD(c);$('ef_uc').value=F.uc;$('ef_ut').value=F.ut;$('ef_us').value=F.us;$('ef_wc').value=F.wc;$('ef_wt').value=F.wt;$('ef_ws').value=F.ws}
function efApply(fn){const c=efF();if(!c)return;fn(c);buildChairs();selChair(c)}
/* v109 : chaque sélecteur ne modifie que sa propre partie (assise = uc, cadre = wc), quel que soit l'élément qui déclenche l'événement */
[['ef_uc','uc'],['ef_wc','wc']].forEach(([id,k])=>{const inp=$(id);inp.oninput=()=>efApply(c=>{c[k]=inp.value})});
[['ef_ut','ut','ui','ef_uif'],['ef_wt','wt','wi','ef_wif']].forEach(([id,k,im,fi])=>$(id).onchange=e=>{efApply(c=>{c[k]=e.target.value});const c=efF();if(c&&c[k]==='img'&&!c[im])$(fi).click()});
$('ef_us').onchange=e=>efApply(c=>{c.us=Math.max(.5,Math.min(40,+e.target.value||6))});
$('ef_ws').onchange=e=>efApply(c=>{c.ws=Math.max(.5,Math.min(40,+e.target.value||2))});
function efImg(inp,key,tk){inp.onchange=e=>{const f=e.target.files[0];e.target.value='';fileImg(f,768,.88,src=>efApply(c=>{c[key]=src;c[tk]='img'}))}}
efImg($('ef_uif'),'ui','ut');efImg($('ef_wif'),'wi','wt');$('ef_ui').onclick=()=>$('ef_uif').click();$('ef_wi').onclick=()=>$('ef_wif').click();
$('ef_del').onclick=()=>$('cd').click();
$('ef_dup').onclick=()=>{const c=efF();if(!c)return;const n={...c,id:'c'+Date.now(),x:c.x+.7,z:c.z+.7};delete n._n;chairs.push(n);buildChairs();selChair(n)};


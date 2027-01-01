/* Textes et affiches sur les murs */
/* lignes françaises d'un texte mural */
const francaisMural=t=>(t.lines&&t.lines.length?t.lines.map(l=>l.s||''):String(t.text||'').split('\n'));
let tN=[];const FONTS=['Arial','Gill Sans','Century Gothic','Futura','Helvetica','Optima','Avenir','Calibri','Tahoma','Verdana','Trebuchet MS','Georgia','Garamond','Baskerville','Palatino Linotype','Didot','Times New Roman','Courier New','Lucida Console','Impact','Comic Sans MS'];
$('et_f').innerHTML=FONTS.map(f=>`<option>${f}</option>`).join('');
const IMC={};function IM(t){let i=IMC[t.img];if(!i){i=IMC[t.img]=new Image;i.onload=()=>buildTexts();i.src=t.img}return i}
function buildTexts(){tN.forEach(n=>n.dispose(false,true));tN=[];
  EXPO.textes.forEach(t=>{if(t.wall<0)return;const [px,py,pz]=pos(t.wall,t.a,t.y),n=nO(t.wall),PX=5.12,wpx=Math.round(t.w*PX),c=cnv(wpx,64),x=c.getContext('2d'),im=t.img?IM(t):null,phys=[];
    const src=(t.lines&&t.lines.length)?t.lines:(t.text||'').split('\n').map(s=>({s}));
    /* version anglaise (traduite à la publication), tant que le français n'a pas changé. La langue est lue sur la page : ce fichier s'exécute avant celui de la visite */
    const anglais=document.documentElement.lang==='en'&&t.linesEn&&t.trad===francaisMural(t).join('\n')?t.linesEn:null;
    src.forEach((l,i)=>{const sz=l.size||t.size,fnt=(l.it!==undefined?l.it:t.it)?'italic ':'',bo=(l.bo!==undefined?l.bo:t.bo)?'bold ':'',F=fnt+bo+sz*PX+'px "'+(l.font||t.font)+'",sans-serif',lh=sz*PX*1.25;x.font=F;let ln='';
      String((anglais?anglais[i]:l.s)||'').split(' ').forEach(wd=>{const q=ln?ln+' '+wd:wd;if(x.measureText(q).width>wpx-48&&ln){phys.push({s:ln,fnt:F,lh,col:l.color,al:l.al});ln=wd}else ln=q});phys.push({s:ln,fnt:F,lh,last:1,col:l.color,al:l.al})});
    const poster=t.kind==='poster'||!!t.img,hasT=src.some(l=>(l.s||'').trim()),tot=phys.reduce((q,l)=>q+l.lh,0),th=hasT?tot+24:0;
    if(poster&&t.img&&im&&im.naturalWidth&&!hasT&&!t._ar){t._ar=1;t.h=t.w*im.naturalHeight/im.naturalWidth}
    c.height=Math.max(40,poster?Math.round(t.h*PX):Math.round(th));if(!poster)t.h=c.height/PX;
    const g=c.getContext('2d');if(poster&&!t.nb){g.fillStyle=t.bg;g.fillRect(0,0,wpx,c.height)}
    if(im&&im.naturalWidth){const ah=c.height-th,k=Math.min(wpx/im.naturalWidth,ah/im.naturalHeight);g.drawImage(im,(wpx-im.naturalWidth*k)/2,(ah-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k)}
    g.fillStyle=t.color;g.textBaseline='top';const A0=t.al||'center';let y=im?c.height-th+12:poster?Math.max(12,(c.height-tot)/2):12;
    phys.forEach(l=>{g.font=l.fnt;g.fillStyle=l.col||t.color;const al=l.al||A0;if(al==='justify'&&!l.last&&l.s.includes(' ')){const ws=l.s.split(' '),tw=ws.reduce((q,w)=>q+g.measureText(w).width,0),gp=(wpx-48-tw)/(ws.length-1);let xx=24;ws.forEach(w=>{g.textAlign='left';g.fillText(w,xx,y);xx+=g.measureText(w).width+gp})}
      else{g.textAlign=al==='justify'?'left':al;g.fillText(l.s,al==='left'||al==='justify'?24:al==='right'?wpx-24:wpx/2,y)}y+=l.lh});
    const tx=new BABYLON.Texture(c.toDataURL(),scene),m=new BABYLON.StandardMaterial('tm',scene);tx.hasAlpha=!poster||!!t.nb;m.emissiveTexture=tx;m.disableLighting=true;m.backFaceCulling=false;if(!poster||t.nb)m.opacityTexture=tx;
    const root=new BABYLON.TransformNode('tt',scene),pl=BABYLON.MeshBuilder.CreatePlane('tx',{width:t.w/100,height:c.height/PX/100},scene);
    const cr=.012+creuxMur(t.wall,t.a,t.w/200);root.position.set(px+n[0]*cr,py,pz+n[1]*cr);root.rotation.y=Math.atan2(-n[0],-n[1]);pl.parent=root;pl.position.z=-.003;pl.material=m;pl.metadata={text:t};t._r=root;tN.push(root);
    if(t===CHOIX.texte){pl.renderOutline=true;pl.outlineColor=new BABYLON.Color3(.16,.24,.61);pl.outlineWidth=.01}
    if(t===CHOIX.texte&&EDITION.mode==='edit'){const hh=c.height/PX/100/2,hw=t.w/200;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>{const hd=BABYLON.MeshBuilder.CreatePlane('th',{size:.08},scene),hm=new BABYLON.StandardMaterial('thm',scene);hm.disableLighting=true;hm.emissiveColor=new BABYLON.Color3(.16,.24,.61);hm.backFaceCulling=false;hd.material=hm;hd.parent=root;hd.position.set(sx*hw,sy*hh,-.008);hd.metadata={thandle:t}})}})}
/* valeur lisible dans un champ : une décimale au plus (étiré à la souris, 142.46912 s'affichait en entier) */
const court=v=>Math.round(v*10)/10;
function fillText(){const t=CHOIX.texte;if(!t)return;EDITEUR.lignes();$('et_f').value=t.font;$('et_s').value=court(t.size);$('et_c').value=t.color;$('et_b').value=t.bg;$('et_w').value=court(t.w);$('et_hh').value=Math.round(t.h);$('et_y').value=Math.round(t.y*100);$('et_bo').checked=!!t.bo;$('et_it').checked=!!t.it;$('et_al').value=t.al||'center';$('et_nb').checked=!!t.nb}
function selText(t){CHOIX.oublier('tableau');unSeulChoisi('texte');CHOIX.choisir('texte',t);buildWorks();buildTexts();syncPanel();fillText()}
/* Mur visé par le centre de l'écran (sinon le plus long) : sert à placer textes, affiches et chaises */
/* salle tout juste reconstruite : ses murs ne sont placés dans la scène qu'à la prochaine image, on les place d'abord (avant : un mur au hasard pouvait être désigné) */
function viewTarget(){const murs=scene.meshes.filter(m=>m.metadata&&m.metadata.wall!==undefined);murs.forEach(m=>{if(m.parent)m.parent.computeWorldMatrix(true);m.computeWorldMatrix(true)});const p=scene.pickWithRay(cam.getForwardRay(40),m=>m.metadata&&m.metadata.wall!==undefined);
  if(p&&p.hit){const wi=p.pickedMesh.metadata.wall,e=SALLE.geo.E[wi],lim=Math.max(0,e.len/2-.3),a=(p.pickedPoint.x-e.m[0])*e.d[0]+(p.pickedPoint.z-e.m[1])*e.d[1];return {wi,e,a:Math.max(-lim,Math.min(lim,a))}}
  const e=SALLE.geo.E.reduce((a,b)=>b.len>=a.len?b:a);return {wi:SALLE.geo.E.indexOf(e),e,a:0}}
function newText(kind,text){const VT=viewTarget(),o={id:'t'+Date.now()+Math.random(),kind,text:text||(kind==='poster'?'AFFICHE\nTitre de l’exposition':'Votre texte'),font:'Georgia',size:kind==='poster'?6:8,color:'#222222',bg:'#f3efe4',w:kind==='poster'?60:120,h:80,wall:VT.wi,a:VT.a,y:1.6};EXPO.textes.push(o);selText(o)}
function dupText(){if(!CHOIX.texte)return;const {_r,...t}=CHOIX.texte,o={...structuredClone(t)/* lignes comprises : les agrandir ne doit pas toucher l'original */,id:'t'+Date.now()+Math.random(),a:CHOIX.texte.a+.3};if(CHOIX.texte.wall>=0&&o.a>bordMur(o.wall,o.w/200))o.a=CHOIX.texte.a-.3;tenirTexte(o);EXPO.textes.push(o);selText(o)}
[['et_f','font'],['et_s','size'],['et_c','color'],['et_b','bg'],['et_w','w'],['et_hh','h'],['et_y','y']].forEach(([id,k])=>$(id).oninput=e=>{const t=CHOIX.texte;if(!t)return;const v=e.target.value;
  t[k]=(k==='text'||k==='font'||k==='color'||k==='bg')?v:k==='y'?bornerY((+v||0)/100,(t.h||0)/200):+v||1;buildTexts()});
$('et_y').onchange=()=>fillText();
[['et_bo','bo'],['et_it','it'],['et_nb','nb']].forEach(([id,k])=>$(id).onchange=e=>{if(CHOIX.texte){CHOIX.texte[k]=e.target.checked;buildTexts()}});
$('et_al').onchange=e=>{if(CHOIX.texte){CHOIX.texte.al=e.target.value;buildTexts()}};
$('et_im').onclick=()=>$('et_if').click();
$('et_if').onchange=async e=>{const f=e.target.files[0];e.target.value='';const l=f&&await lireImg(f);if(!l)return;const c=fitCv(l.im,1400);
  const png=/png/i.test(f.type),nw=!CHOIX.texte;if(nw)newText('poster');const t=CHOIX.texte;if(nw)t.text='';t.kind='poster';t.img=c.toDataURL(png?'image/png':'image/jpeg',.9);t.nb=png;t.h=t.w*c.height/c.width;t._ar=1;ajusterTexte(t);buildTexts();fillText()};
$('et_w').oninput=e=>{const t=CHOIX.texte;if(!t)return;const v=+e.target.value||10;if((t.kind==='poster'||t.img)&&t.w>0){const r=t.h/t.w;t.w=Math.min(v,1200/r);t.h=t.w*r;$('et_hh').value=Math.round(t.h)}else t.w=v;buildTexts()};
$('et_hh').oninput=e=>{const t=CHOIX.texte;if(!t)return;const v=+e.target.value||10;if(t.w>0&&t.h>0){const r=t.w/t.h;t.h=Math.min(v,1200/r);t.w=t.h*r;$('et_w').value=Math.round(t.w)}else t.h=v;buildTexts()};
/* le champ montre la valeur gardée : 12 m au plus, et pas plus que le mur */
$('et_w').onchange=$('et_hh').onchange=$('et_s').onchange=()=>{if(CHOIX.texte){ajusterTexte(CHOIX.texte);buildTexts();tenirLettres(CHOIX.texte)}fillText()};
/* Éditeur de lignes : chaque ligne a son texte, sa police, sa taille, son gras / italique */
/* lignes du texte choisi : affichées par l'éditeur de texte, qui fournit cette étape (ui/components/editeur-texte.js) */
const EDITEUR={lignes(){}};
/* poignée tenue : TR = texte et dimensions au départ */
function trMove(TR){const t=TR.t,p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall===t.wall);if(!p.hit)return;const E=SALLE.geo.E[t.wall%SALLE.geo.E.length],a=(p.pickedPoint.x-E.m[0])*E.d[0]+(p.pickedPoint.z-E.m[1])*E.d[1],nw=Math.max(10,2*Math.abs(a-t.a)*100),f=nw/TR.w0;
  t.w=nw;if(t.kind==='poster'||t.img)t.h=TR.h0*f;t.size=TR.s0*f;(t.lines||[]).forEach((l,i)=>{if(TR.ls[i])l.size=TR.ls[i]*f});buildTexts()}
$('at').onclick=()=>newText('text');$('ap').onclick=()=>newText('poster');$('et_dup').onclick=dupText;
$('et_del').onclick=()=>{EXPO.retirer(CHOIX.texte);CHOIX.oublier('texte');buildTexts();syncPanel()};
addEventListener('keydown',e=>{if(inField(e)||EDITION.mode!=='edit')return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='v'&&CHOIX.texte){e.preventDefault();dupText()}
  else if(CHOIX.texte&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();$('et_del').click()}});
/* plan 2D ouvert : rien n'est collé (avant : un texte apparaissait sur un mur, derrière le plan) */
addEventListener('paste',e=>{if(inField(e)||EDITION.mode!=='edit'||!$('plx').hidden)return;const tx=e.clipboardData.getData('text');if(tx){e.preventDefault();newText('text',tx)}});
buildTexts();
APRES.choix.push(n=>{if(n==='texte')buildTexts()});
/* texte construit plus haut que le mur (lettres énormes, ou trop de lignes) : ses lettres rétrécissent jusqu'à ce qu'il tienne ; avant, il traversait le sol et le plafond */
function tenirLettres(t){if(t.wall<0||t.kind==='poster'||t.img)return;let n=0;while(t.h>100*SALLE.hauteur+.1&&n<40){const k=Math.min(.95,Math.max(.1,100*SALLE.hauteur/t.h)),r=v=>Math.max(.5,Math.floor(v*k*10)/10);t.size=r(t.size);(t.lines||[]).forEach(l=>{if(l.size)l.size=r(l.size)});n++;buildTexts()}
  if(n){tenirTexte(t);buildTexts();notify('Lettres réduites : le texte était plus haut que le mur.')}}

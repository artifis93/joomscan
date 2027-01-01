/* ===== Fiche d'un tableau, onglet « Superposer » : construire et régler une pile (piles.js) ===== */
{const IMG=new Map();let choix=false,zones=[];
 const image=(u,f)=>{let i=IMG.get(u);if(!i){i=new Image;i.onload=()=>dessin();i.src=u;IMG.set(u,i);if(IMG.size>200)IMG.delete(IMG.keys().next().value)}return i.complete&&i.naturalWidth?i:null};
 const onglet=n=>[1,2,3].forEach(i=>{$('p'+i).hidden=i!==n;$('tab'+i).className=i===n?'on':''});
 [1,2,3].forEach(i=>$('tab'+i).onclick=()=>{onglet(i);remplir()});
 /* le mur vu de face, à l'échelle : la pile, le sol, le haut du mur et une silhouette de 1,70 m */
 function dessin(){const k=cur(),cv=$('sup_c');if(!k||k.wall<0||$('p3').hidden)return;const x=cv.getContext('2d'),W=cv.width,H=cv.height,m=membres(k),A=hx(bloc(k)),B=bloc(k),e=Math.min((H-26)/SALLE.hauteur,(W-150)/(2*A.w)),X=a=>W/2+30-(a-B.a)*e,Y=y=>H-14-y*e;
   x.clearRect(0,0,W,H);x.fillStyle='#f3f1ec';x.fillRect(0,Y(SALLE.hauteur),W,SALLE.hauteur*e);x.fillStyle='#c9c6bf';x.fillRect(0,Y(0),W,4);x.fillRect(0,Y(SALLE.hauteur)-3,W,3);
   x.fillStyle='#b9bdc8';const s=1.7*e,sx0=46;x.beginPath();x.arc(sx0,Y(1.7)+s*.07,s*.07,0,7);x.fill();x.beginPath();x.roundRect(sx0-s*.11,Y(1.7)+s*.16,s*.22,s*.84,s*.07);x.fill();
   zones=m.map((w,i)=>{const d=hx(w),z=[X(w.a)-d.w*e,Y(w.y+d.h),2*d.w*e,2*d.h*e],im=image(w.img),b=w.cont?0:((w.f||0)+(w.m||0))/100*(w.sc||1)*e;x.fillStyle=w.cont?'#ddd':(w.fc||S.fc);x.fillRect(...z);
     if(im)x.drawImage(im,z[0]+b,z[1]+b,z[2]-2*b,z[3]-2*b);if(w===k){x.strokeStyle='#1a5fd6';x.lineWidth=5;x.strokeRect(z[0]-3,z[1]-3,z[2]+6,z[3]+6)}
     x.fillStyle='#1a5fd6';x.beginPath();x.arc(z[0]-20,z[1]+z[3]/2,14,0,7);x.fill();x.fillStyle='#fff';x.font='600 17px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,z[0]-20,z[1]+z[3]/2+1);return [w,...z]})}
 $('sup_c').onclick=e=>{const c=$('sup_c'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height,z=zones.find(z=>x>=z[1]&&x<=z[1]+z[3]&&y>=z[2]&&y<=z[2]+z[4]);if(z)select(z[0])};
 const vignette=(w,t,bt)=>'<div class="ci'+(w.id===CHOIX.tableau?' on':'')+'" data-id="'+esc(w.id)+'"><img src="'+esc(w.img)+'" alt=""><div><b>'+esc(w.title||'Sans titre')+'</b><br><small>'+t+'</small></div><span>'+bt+'</span></div>';
 function remplir(){const k=cur();if(!k||EDITION.mode!=='edit'||$('p3').hidden)return;const seul=k.wall<0,B=bloc(k),m=membres(k),pile=m.length>1;
   $('sup_n').hidden=!seul;$('sup_o').hidden=seul;$('e_y').disabled=!!k.pile;if(seul)return;
   $('sup_l').innerHTML=m.map((w,i)=>vignette(w,'Centre à '+Math.round(w.y*100)+' cm du sol',pile?'<button data-s="-1" title="Monter" aria-label="Monter"'+(i?'':' disabled')+'>▲</button><button data-s="1" title="Descendre" aria-label="Descendre"'+(i<m.length-1?'':' disabled')+'>▼</button><button data-s="0" title="Sortir de la pile" aria-label="Sortir de la pile">✕</button>':'')).join('');
   $('sup_t').textContent=pile?'Hauteur totale '+metres(B.h/100)+' · encore '+metres(Math.max(0,SALLE.hauteur-B.h/100))+' libres sur le mur':'Ajoutez un tableau : il se place sous celui-ci, et les deux restent ensemble.';
   $('sup_r').hidden=!pile;if(pile){$('sup_g').value=B.P.g;$('sup_y').value=Math.round(B.y*100);document.querySelectorAll('#sup_a button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.al===B.P.al))}
   const L=EXPO.tableaux.filter(w=>!m.includes(w)).sort((p,q)=>(p.wall>=0)-(q.wall>=0));$('sup_b').innerHTML=choix?'Terminé':'＋ Ajouter un tableau';$('sup_v').hidden=!choix;
   if(choix)$('sup_v').innerHTML=L.map(w=>vignette(w,w.wall<0?'Dans le catalogue':w.pile?'Dans une autre pile':'Accroché, n° '+ON(w),'<button data-s="+">Ajouter</button>')).join('')||'<small>Aucun autre tableau : ajoutez d’abord des images.</small>';
   dessin()}
 const visé=e=>{const b=e.target.closest('button'),r=e.target.closest('.ci');return [r&&EXPO.tableaux.find(w=>w.id===r.dataset.id),b&&b.dataset.s]};
 $('sup_l').onclick=e=>{const [w,s]=visé(e);if(!w)return;if(s===undefined||s===null)select(w);else if(s==='0')sortirDePile([w]);else echanger(w,+s)};
 $('sup_v').onclick=e=>{const [w,s]=visé(e);if(w&&s)empiler(cur(),w)};
 $('sup_b').onclick=()=>{choix=!choix;remplir()};
 const regler=(k,f)=>{if(k&&k.pile)changerPile(k,()=>f(k.pile))};
 $('sup_g').onchange=e=>{const v=num(e.target.value);regler(cur(),P=>{if(v>=0)P.g=Math.max(5,Math.min(100,v))})};
 $('sup_y').onchange=e=>{const v=num(e.target.value);regler(cur(),P=>{if(v>0)P.y=v/100})};
 $('sup_a').onclick=e=>{const b=e.target.closest('button');if(b)regler(cur(),P=>{P.al=b.dataset.al})};
 $('sup_s').onclick=()=>{const k=cur();if(k&&k.pile)sortirDePile(bloc(k).m.slice(1))};
 /* bouton du catalogue : ouvre l'onglet sur le tableau choisi, sinon sur le premier accroché */
 $('csup').onclick=()=>{const k=cur(),q=k&&k.wall>=0?k:EXPO.tableaux.find(w=>w.wall>=0);if(!q){notify('Accrochez d’abord un tableau : les autres se placeront dessous.');return}onglet(3);choix=true;select(q)};
 APRES.panneau.push(remplir);APRES.panneau.push(()=>{const k=cur();if(k)$('e_y').disabled=!!k.pile})}

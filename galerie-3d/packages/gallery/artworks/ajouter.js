/* Images ajoutées : lecture, taille de départ, accrochage à la première place libre ou dans l'ordre des numéros */
$('add').onclick=()=>{EDITION.changer({emplacement:null});$('f').click()};
/* taille d'un tableau ajouté : 60 cm de large, sauf image si haute qu'elle dépasserait du mur (elle tient alors en hauteur, proportions gardées) ; jamais moins de 1 cm */
const tailleDepart=(w,H)=>{const max=200*Math.min(1.5,SALLE.hauteur-1.5)-20,k=Math.min(60,max*w/H);return {w:Math.max(1,k===60?60:Math.round(k*10)/10),h:Math.max(1,k===60?Math.round(60*H/w):max)}};
/* image lue → champs de l'œuvre : JPEG, ou PNG avec son contour si elle est détourée */
const imageOeuvre=im=>{const c=fitCv(im,3200),ct=contour(c);return ct?{cont:ct,t:1.5,img:c.toDataURL('image/png')}:{img:c.toDataURL('image/jpeg',.93)}};
$('f').onchange=async e=>{let files=[...e.target.files];const rates=[],liste=listeNumerotee(files),depart=EDITION.emplacement,suite=[],neufs=[],ecarts=[];e.target.value='';if(liste){files=liste.map(o=>o.f);EDITION.changer({emplacement:null})}
  for(const [i,f] of files.entries()){const l=await lireImg(f,files.length>1?'Lecture de l’image '+(i+1)+' sur '+files.length+'…':undefined);if(patienter.annule)break;if(!l){rates.push(f.name);continue}const im=l.im;
    const n=EXPO.tableaux.length,pl=liste?null:EDITION.emplacement||SL().find(z=>!EXPO.tableaux.some(w=>slotMatch(z,w)));EDITION.changer({emplacement:null});const info=liste?liste.find(o=>o.f===f):nomNumerote(f.name);EXPO.tableaux.push({id:'u'+Date.now()+n,title:info.titre,year:'',medium:'',...tailleDepart(im.width,im.height),
      wall:pl?pl.wall:-1,a:pl?pl.a:0,y:pl?pl.y:1.5,f:2.5,m:0,fc:'#141414',...imageOeuvre(im)});{const k=EXPO.tableaux.at(-1);if(!appliquerNom(k,info))ecarts.push(k.title||f.name);neufs.push([k,info.n]);if(liste){suite.push(k);continue}if(pl&&hits(k,k.wall,k.a,k.y)){const fa=freeA(k,k.wall,k.a,k.y,bordMur(k.wall,hx(k).w));if(fa!==null)k.a=fa}if(!pl||hits(k,k.wall,k.a,k.y))placeFree(k)}}
  /* liste numérotée : accrochée d'un coup, une fois toutes les tailles connues */
  const L=suite.filter(k=>EXPO.tableaux.includes(k)),reste=L.length?accrocherSuite(L,depart):0;
  const ecart=ecarts.length?' La taille écrite ne va pas avec l’image ou la hauteur de la salle, à vérifier : '+ecarts.join(', ')+'.':'';if(ecart&&!L.length&&!rates.length)notify(ecart.trim());
  if(L.length&&!rates.length&&!L.some(k=>k.wall<0))notify(L.length+' tableaux accrochés dans l’ordre de leurs numéros.'+(reste?' Place insuffisante sur une seule rangée : les '+reste+' derniers sont posés où il en restait.':'')+ecart);
  if(!$('plx').hidden){try{slotAdopt()}catch(_){signale('projet',_)}}buildWorks();etapes('ajout',neufs.filter(([k])=>EXPO.tableaux.includes(k)));etapes('plan')
  /* un message remplace le précédent : s'il y a plusieurs fichiers en cause, un seul message les nomme tous */
  if(rates.length>1)notify(rates.length+' fichiers sur '+files.length+' n’ont pas pu être ajoutés : '+rates.join(', ')+(ecart&&'.'+ecart))};

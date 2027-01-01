/* infobulles et noms lus aux personnes malvoyantes : en anglais (le français est dans la page) */
const LIBELLES={'Menu':'Menu','Fermer':'Close','Aller au centre de la pièce':'Go to the centre of the room','Recentrer':'Recentre','Recentrer la caméra':'Recentre the camera',
 'Œuvre précédente':'Previous work','Œuvre suivante':'Next work','Avancer':'Move forward','Reculer':'Move back','Tourner à gauche':'Turn left','Tourner à droite':'Turn right'},LBO=[];
function applyLibelles(){if(!LBO.length)document.querySelectorAll('[title],[aria-label]').forEach(e=>['title','aria-label'].forEach(a=>{const f=e.getAttribute(a);if(LIBELLES[f])LBO.push([e,a,f])}));
  LBO.forEach(([e,a,f])=>e.setAttribute(a,LANG==='en'?LIBELLES[f]:f));document.documentElement.lang=LANG}
let langueVue='fr';
function applyLang(){applyLibelles();/* titre et textes sur les murs : refaits seulement quand la langue change */if(langueVue!==LANG){langueVue=LANG;titre();buildTexts()}document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=tr(el.dataset.i));$('vm').querySelector('[data-a=tour] span').textContent=tr(tourT?'stop':'tour');
  document.querySelectorAll('#vm .lg a').forEach(a=>{a.classList.toggle('on',a.dataset.l===LANG)})}
/* le menu dit « arrêter » pendant la visite guidée */
APRES.langue.push(applyLang);APRES.visite.push(applyLang);applyLang();

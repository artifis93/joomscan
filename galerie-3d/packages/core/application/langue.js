/* Langue de la page (français ou anglais) et textes courts de la visite */
let LANG='fr';const choisirLangue=l=>{LANG=l;etapes('langue')};
const TXT={fr:{fs:'Accédez au Plein Écran',help:'Aide',back:'Retour',tour:'Démarrer la visite guidée',stop:'Arrêter la visite guidée',list:'Liste des œuvres',about:'À propos de l’Exposition',how:'Comment ?',
 h1:'<b>cliquer et déplacer la souris</b> pour tourner la caméra',h2:'Utilisez les <b>touches fléchées</b> ou les <b>boutons à l’écran</b> pour naviguer',h3:'<b>cliquez sur l’œuvre</b> ou sur le sol pour vous rendre directement à cet endroit',
 h4:'<b>pincez / écartez deux doigts</b> pour zoomer · <b>un doigt</b> pour tourner · touchez le sol ou une œuvre pour y aller',
 kb:'Raccourcis de navigation au clavier',k1:'Naviguez avec les touches fléchées ou WASD + QE',k2:'Sélectionnez les menus et les éléments d’interface',k3:'Sélectionnez une œuvre visible en 3D',k4:'Affichez les détails de l’œuvre sélectionnée',k5:'Démarrer/arrêter la visite guidée',k6:'Basculer en plein écran',works:'œuvre(s)',prix:'Prix',part:'Collection particulière',site:'> Site',info:'Informations',sujet:'Demande d’information',msg:'Bonjour,\n\nJe souhaite recevoir des informations sur cette œuvre :',dim:'h x l'},
 en:{fs:'Enter fullscreen',help:'Help',back:'Back to start',tour:'Start guided tour',stop:'Stop guided tour',list:'List of works',about:'About the Exhibition',how:'How to?',
 h1:'<b>click and drag the mouse</b> to turn the camera',h2:'Use the <b>arrow keys</b> or the <b>on-screen buttons</b> to navigate',h3:'<b>click on an artwork</b> or on the floor to go straight there',
 h4:'<b>pinch / spread two fingers</b> to zoom · <b>one finger</b> to look around · tap the floor or an artwork to go there',
 kb:'Keyboard navigation shortcuts',k1:'Navigate with the arrow keys or WASD + QE',k2:'Select menus and interface elements',k3:'Select an artwork visible in 3D',k4:'Show details of the selected artwork',k5:'Start/stop the guided tour',k6:'Toggle fullscreen',works:'work(s)',prix:'Price',part:'Private collection',site:'> Website',info:'Information',sujet:'Information request',msg:'Hello,\n\nI would like some information about this work:',dim:'h x w'}};
const tr=k=>(TXT[LANG]&&TXT[LANG][k])||TXT.en[k];
/* textes écrits par l'auteur : en anglais, le champ « …En » (titleEn, mediumEn, descEn) ; vide, le français reste */
const selonLangue=(o,c)=>(LANG==='en'&&o[c+'En'])||o[c]||'';
const motFermer=()=>LANG==='en'?'Close':'Fermer';

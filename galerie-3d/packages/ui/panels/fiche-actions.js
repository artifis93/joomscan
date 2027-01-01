/* ===== Fiche d'un tableau, en bas : commentaire audio (joué au visiteur par gallery/artworks/audio.js), vidéo, copier, coller, décrocher, supprimer ===== */
/* Copier / coller les paramètres d'une œuvre (sauf titre, description et lien web) ; la largeur est copiée, la hauteur suit les proportions de l'image */
const CPK=['cd','w','f','m','t','fc','mc','y','artist','year','medium','genre','tr','sc','np'];let CPB=null;
const pasteTo=k=>{if(!CPB)return;CPK.forEach(p=>{if(!(p in CPB))return;if(p==='w'){const r=k.h/k.w;k.w=CPB.w;k.h=Math.round(CPB.w*r)}else if(p!=='y'||!k.pile){if(CPB[p]===undefined)delete k[p];else k[p]=CPB[p]}})};
/* réglage d'aspect laissé par défaut : copié aussi (undefined), sinon le tableau d'arrivée gardait sa transparence, son échelle, son épaisseur ou sa couleur */
const CPD=['cd','t','fc','mc','tr','sc','np'];
{const vue=MODULES.monter($('e_bas'),MODULES.BasTableau),avec=f=>()=>{const k=cur();if(k)f(k)},
  ajouterSon=async f=>{const k=cur();if(!k)return;if(!/\.mp3$/i.test(f.name)&&f.type!=='audio/mpeg')return notify('Choisissez un fichier MP3.');
   if(f.size>15*1048576)return notify('Ce fichier pèse '+Math.round(f.size/1048576)+' Mo : 15 Mo au plus par tableau (un MP3 à 128 kbit/s d’un quart d’heure).');
   const u=await lireFic(f,'Lecture de l’audio…');if(!u)return notify('« '+f.name+' » n’a pas pu être lu.');
   k.audio='data:audio/mpeg;base64,'+u.slice(u.indexOf(',')+1);k.audioNom=f.name;syncPanel();etatModifie()};
 const remplir=k=>vue.afficher({video:!!k.video,son:k.audio?{cle:k.id+k.audio.length,nom:k.audioNom||'fichier MP3',source:k.audio}:null,
  onSon:ajouterSon,onRetirerSon:avec(k=>{delete k.audio;delete k.audioNom;syncPanel();etatModifie()}),onVideo:f=>{const k=cur();if(k)addVideos([f],k)},
  onCopier:avec(k=>{CPB={};CPK.forEach(p=>{if(k[p]!==undefined||CPD.includes(p))CPB[p]=k[p]})}),
  onColler:avec(k=>{if(!CPB)return;retailler(k,pasteTo);buildWorks();syncPanel()}),
  onCollerPartout:()=>{if(!CPB)return;const n=EXPO.tableaux.filter(k=>retailler(k,pasteTo)).length;if(n)notify('Pas assez de place sur les murs : '+(n>1?n+' tableaux gardent leurs dimensions.':'1 tableau garde ses dimensions.'));buildWorks();syncPanel()},
  onDecrocher:avec(k=>{k.wall=-1;CHOIX.oublier('tableau');buildWorks();syncPanel()}),onSupprimer:del});
 /* dans la page dès le départ, même sans tableau choisi */remplir({});surFiche(remplir);
 /* fiche refermée : l'essai du son s'arrête */APRES.etat.push(()=>{const a=$('e_au');if(a&&$('ed').hidden)a.pause()})}

// Parcours audio : on ajoute un MP3 dans la fiche, le visiteur voit l'icône et peut l'écouter ; le son suit le projet et la publication
// node ecran/audio.js ../index.html      (la lecture réelle du son n'est pas vérifiable sans lecteur MP3 : le lecteur est simulé)
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',viewport:{width:1300,height:800}});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=c.height=60;
  works=['a','b'].map((id,i)=>({id,img:c.toDataURL(),w:60,h:60,f:0,m:0,wall:0,a:i*1.2-.6,y:1.5,title:id}));rebuildAll();select(works[0]);
  SON.a.play=function(){this._p=false;this.dispatchEvent(new Event('play'));return Promise.resolve()};SON.a.pause=function(){this._p=true;this.dispatchEvent(new Event('pause'))};Object.defineProperty(SON.a,'paused',{get(){return this._p!==false}})});
await p.setInputFiles('#e_auf',{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('x')});await p.waitForTimeout(400);
ok('un autre fichier qu’un MP3 est refusé',await p.evaluate(()=>!works[0].audio&&/MP3/.test($('g3dnote').textContent)));
await p.setInputFiles('#e_auf',{name:'visite 1.mp3',mimeType:'audio/mpeg',buffer:Buffer.alloc(6000,7)});await p.waitForFunction(()=>works[0].audio,null,{timeout:20000});
const f=await p.evaluate(()=>({nom:$('e_aun').textContent,oter:!$('e_aus').hidden,essai:!$('e_au').hidden,data:works[0].audio.slice(0,22)}));
ok('MP3 ajouté dans la fiche : nom, lecteur d’essai et bouton pour le retirer',/visite 1\.mp3/.test(f.nom)&&f.oter&&f.essai&&f.data==='data:audio/mpeg;base64',f);
const v=await p.evaluate(()=>{$('mode').click();showCard(works[0]);const b=$('ca_son'),r=b.getBoundingClientRect(),av={carte:r.width>0,texte:b.textContent,fleches:$('wa').getClientRects().length>0};
  b.click();const joue={src:SON.a.src.slice(0,5),texte:b.textContent,bleu:b.classList.contains('joue')};b.click();const pause=b.textContent;b.click();
  $('cx').click();const ferme=!SON.a.paused;toWork(works[1]);const autre={arret:SON.a.paused,icone:!$('wa').hidden};showCard(works[1]);const sans=$('ca_son').hidden;$('card').hidden=true;fillVL();
  return {av,joue,pause,ferme,autre,sans,liste:$('vll').textContent.split('🎧').length-1}});
ok('visiteur : icône casque sur la fiche et à côté des flèches, « Écouter » puis « Pause »',v.av.carte&&/Écouter/.test(v.av.texte)&&v.av.fleches&&v.joue.src==='blob:'&&/Pause/.test(v.joue.texte)&&v.joue.bleu&&/Écouter/.test(v.pause),v);
ok('fiche fermée : le son continue ; autre tableau : il s’arrête, et pas d’icône sans audio',v.ferme&&v.autre.arret&&!v.autre.icone&&v.sans&&v.liste===1,v);
const s=await p.evaluate(async()=>{const t=projectText(),sp=splitImgs(t),j=JSON.parse(sp.json),nom=j.works[0].audio;const lu=lireFormat(JSON.parse(sp.json),{S,SF,chairs}).works[0].audio,mauvais=lireFormat({works:[{...works[0],_r:undefined,audio:'https://ailleurs/x.mp3'}]},{S,SF,chairs}).works[0].audio;
  return {nom,lu,mauvais,octets:(sp.files.find(f=>f.name===nom)||{data:[]}).data.length,projet:JSON.parse(t).works[0].audioNom}});
ok('projet : le son est enregistré ; publication : fichier .mp3 à part, relu ; adresse étrangère refusée',/^img\/\w+\.mp3$/.test(s.nom)&&s.lu===s.nom&&s.octets===6000&&s.mauvais===undefined&&s.projet==='visite 1.mp3',s);
const r=await p.evaluate(()=>{$('mode').click();select(works[0]);$('e_aus').click();return {a:works[0].audio,cache:$('e_au').hidden}});
ok('retiré : plus de son dans la fiche',r.a===undefined&&r.cache,r);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

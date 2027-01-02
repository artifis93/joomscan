/* ===== Traduction en anglais au moment de publier : tout ce que l'auteur a écrit, sauf les titres des œuvres (règles : traduction.ts) =====
   La galerie ne sait pas traduire elle-même. Elle demande, dans l'ordre : à Claude, quand elle est ouverte comme artefact (avec l'accord de
   l'auteur, sur son compte) ; sinon au traducteur intégré du navigateur (Chrome sur ordinateur). Ailleurs, rien n'est traduit et elle le dit. */
function textesATraduire(){const champ=MODULES.champATraduire,page=perime=>({nettoyer:rtClean,perime}),L=[...champ(S,'titleEn',S.title)];
  if((S.aboutH||S.about||'').trim())L.push(...champ(S,'aboutEnH',aboutHTML(),page(false)));
  /* introduction : le texte d'origine a déjà sa traduction */
  if(S.intro!==undefined||INTRO.perimee())L.push(...champ(S,'introEn',INTRO.texte(),page(INTRO.perimee())));
  EXPO.tableaux.filter(k=>k.wall>=0).forEach(k=>{L.push(...champ(k,'descEn',k.desc),...champ(k,'mediumEn',partsTechnique(k.medium)[0]));
    const p=String(k.price??'').trim();if(typeof ecrirePrix(p)==='string'&&!estParticuliere(p)&&!PRIX_EN[normeTxt(p)])L.push(...champ(k,'priceEn',p))});
  EXPO.textes.filter(t=>t.wall>=0).forEach(t=>L.push(...MODULES.muralATraduire(t,francaisMural(t))));return L}
/* null si aucun traducteur n'est disponible */
async function traducteur(){const claude=window.claude&&window.claude.use?await window.claude.use('sample'):null;
  return claude?MODULES.traducteurClaude(q=>claude.json(q)):self.Translator?MODULES.traducteurNavigateur(self.Translator,e=>signale('traduction',e)):null}
/* appelée par « Publier » avant de préparer le dossier ; « etape » reçoit ce qui est en cours, puis null. Une panne n'empêche pas de publier : le français reste, et un message le dit */
async function traduireAvantPublication(etape){const L=textesATraduire();if(!L.length)return;etape('Traduction en anglais…');let tr,r={faits:0};
  try{tr=await traducteur();if(tr)r=await MODULES.traduireTextes(L,tr)}catch(erreur){r={faits:0,erreur}}
  if(r.erreur){signale('traduction',r.erreur);notify('La traduction en anglais n’a pas abouti : '+(r.faits?'une partie des textes reste':'les textes restent')+' en français dans le dossier. Recommencez « Publier » pour réessayer.')}
  else notify(tr?'Traduction en anglais faite : '+r.faits+' texte'+(r.faits>1?'s':'')+'. Les titres des œuvres ne sont pas traduits.':'Publié sans traduction : ce navigateur ne sait pas traduire. Publiez depuis l’artefact Claude, ou depuis Chrome sur ordinateur.');
  if(r.faits){etatModifie();etapes('panneau')}
  etape(null)}

/* Fiche d'un tableau en édition : onglet « Informations », puis le bas de la fiche (commentaire audio, copier, coller, décrocher, supprimer) */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';
import { Icone } from '../react/icones.tsx';

export const InformationsTableau = (p: { readonly champs: readonly Champ[]; readonly anglais: readonly Champ[] }): ReactNode => (
  <>
    {p.champs.map((c) => <ChampDeFiche key={c.id} c={c} />)}
    <details className="w1" id="e_en"><summary>Version anglaise (bouton EN)</summary>{p.anglais.map((c) => <ChampDeFiche key={c.id} c={c} />)}</details>
  </>
);

export interface ActionsTableau {
  /** commentaire audio du tableau ; « cle » change avec lui */
  readonly son: { readonly cle: string; readonly nom: string; readonly source: string } | null;
  readonly video: boolean;
  readonly onSon: (fichier: File) => void;
  readonly onRetirerSon: () => void;
  readonly onVideo: (fichier: File) => void;
  readonly onCopier: () => void;
  readonly onColler: () => void;
  readonly onCollerPartout: () => void;
  readonly onDecrocher: () => void;
  readonly onSupprimer: () => void;
}
/** champ caché qui reçoit un fichier ; le même fichier peut être choisi deux fois de suite */
const Fichier = (p: { readonly id: string; readonly formats: string; readonly onFichier: (f: File) => void }): ReactNode => (
  <input id={p.id} type="file" accept={p.formats} hidden onChange={(e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) p.onFichier(f);
  }} />
);
const ouvrir = (id: string): void => { document.getElementById(id)?.click(); };

const Son = ({ son }: Pick<ActionsTableau, 'son'>): ReactNode => {
  const ref = useRef<HTMLAudioElement>(null), cle = son?.cle, source = son?.source;
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.pause();
    if (source) a.src = source;
    else a.removeAttribute('src');
  }, [cle, source]);
  return <audio ref={ref} id="e_au" controls preload="metadata" hidden={!son} />;
};
export const BasTableau = (p: ActionsTableau): ReactNode => {
  const [copie, setCopie] = useState(false), minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  /* affiché et minuté au clic même : une page chargée retarderait les effets de React */
  const dire = (oui: boolean): void => { flushSync(() => { setCopie(oui); }); };
  const copier = (): void => {
    p.onCopier();
    dire(true);
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => { dire(false); }, 1500);
  };
  return (
    <>
      <Fichier id="e_vf" formats="video/*" onFichier={p.onVideo} />
      <button id="e_aub" type="button" onClick={() => { ouvrir('e_auf'); }}>🎧 <span>{p.son ? 'Remplacer l’audio (MP3)…' : 'Ajouter un audio (MP3)…'}</span></button>
      <Fichier id="e_auf" formats=".mp3,audio/mpeg" onFichier={p.onSon} />
      <div id="e_son">
        <small id="e_aun">{p.son ? `Audio : ${p.son.nom}` : ''}</small>
        <Son son={p.son} />
        <button id="e_aus" type="button" hidden={!p.son} onClick={p.onRetirerSon}>Retirer l’audio</button>
      </div>
      <div className="act">
        <button id="e_vr" type="button" hidden={!p.video} onClick={() => { ouvrir('e_vf'); }}><Icone nom="video" />Charger la vidéo…</button>
        <button id="e_cp" type="button" onClick={copier}><Icone nom="copy" />{copie ? 'Paramètres copiés ✓' : 'Copier les paramètres'}</button>
        <button id="e_pp" type="button" onClick={p.onColler}><Icone nom="paste" />Coller les paramètres</button>
        <button id="e_pa" type="button" onClick={p.onCollerPartout}><Icone nom="paste" />Coller sur toutes les œuvres</button>
        <button id="e_u" type="button" onClick={p.onDecrocher}><Icone nom="unhook" />Décrocher (retour au catalogue)</button>
        <button id="e_d" type="button" className="dg" onClick={p.onSupprimer}><Icone nom="trash" />Supprimer ce tableau</button>
      </div>
    </>
  );
};

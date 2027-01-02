/* Champs de la fenêtre vidéo. Comme dans les autres fiches, la valeur est écrite dans le champ à chaque affichage, sauf celui où l'on tape,
   et l'événement « valeur validée » du navigateur (Entrée, champ quitté) est branché directement : React n'en a pas. */
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { CHOIX_VIDEO, nombreBorne, teinteOuDefaut, type StyleTexte } from './cartons.ts';
import { POLICES, type PoliceImportee } from './polices.ts';
import type { StyleComplet } from './reglages.ts';

type Element = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
function useValeur<E extends Element>(valeur: string, valide: (v: string) => void, frappe?: (v: string) => void): RefObject<E | null> {
  const ref = useRef<E>(null);
  useLayoutEffect(() => {
    const e = ref.current;
    if (!e) return;
    if (document.activeElement !== e || e instanceof HTMLSelectElement) e.value = valeur;
    e.onchange = () => { valide(e.value); };
    e.oninput = () => { frappe?.(e.value); };
  });
  return ref;
}
const rien = (): void => { /* la frappe suffit */ };

export const Champ = ({ nom, children }: { readonly nom: string; readonly children: ReactNode }): ReactNode => <label className="vch"><span>{nom}</span>{children}</label>;
export const Ligne = ({ children }: { readonly children: ReactNode }): ReactNode => <div className="vlig">{children}</div>;
export const Explication = ({ children, id }: { readonly children: ReactNode; readonly id?: string }): ReactNode => <p className="vexp" id={id}>{children}</p>;

interface PropsTexte { readonly valeur: string; readonly onValide: (v: string) => void; readonly invite?: string; readonly type?: 'text' | 'url' }
export const Texte = ({ valeur, onValide, invite, type = 'text' }: PropsTexte): ReactNode => <input ref={useValeur<HTMLInputElement>(valeur, onValide)} type={type} placeholder={invite} />;
export const TexteLong = ({ valeur, onValide }: PropsTexte): ReactNode => <textarea ref={useValeur<HTMLTextAreaElement>(valeur, onValide)} rows={2} />;
interface PropsNombre { readonly valeur: number | string; readonly min: number; readonly max: number; readonly pas?: number; readonly invite?: number; readonly dit?: string; readonly onValide?: (v: string) => void; readonly onFrappe?: (v: string) => void }
export const Nombre = ({ valeur, min, max, pas, invite, dit, onValide, onFrappe }: PropsNombre): ReactNode =>
  <input ref={useValeur<HTMLInputElement>(String(valeur), onValide ?? rien, onFrappe)} type="number" min={min} max={max} step={pas} placeholder={invite === undefined ? undefined : String(invite)} aria-label={dit} />;
export const Curseur = ({ valeur, onValide }: { readonly valeur: number; readonly onValide: (v: number) => void }): ReactNode =>
  <input ref={useValeur<HTMLInputElement>(String(valeur), (v) => { onValide(Number(v)); })} type="range" min={0} max={100} />;
const Teinte = ({ valeur, onValide }: { readonly valeur: string; readonly onValide: (v: string) => void }): ReactNode => <input ref={useValeur<HTMLInputElement>(valeur, onValide)} type="color" />;
export const Case = ({ valeur, dit, onValide, children }: { readonly valeur: boolean; readonly dit?: string; readonly onValide: (v: boolean) => void; readonly children?: ReactNode }): ReactNode => {
  const c = <input type="checkbox" checked={valeur} aria-label={dit} onChange={(e) => { onValide(e.target.checked); }} />;
  return children ? <label className="vcase">{c} {children}</label> : c;
};
export const Choix = ({ liste, valeur, onValide }: { readonly liste: Readonly<Record<string, string>>; readonly valeur: string; readonly onValide: (v: string) => void }): ReactNode =>
  <select ref={useValeur<HTMLSelectElement>(valeur, onValide)}>{Object.entries(liste).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>;
/** familles par usage, puis celles que l'on a importées ; commun : on peut garder la police de la vidéo (valeur vide) */
export const ChoixPolice = ({ valeur, importees, commun = false, onValide }: { readonly valeur: string; readonly importees: readonly PoliceImportee[]; readonly commun?: boolean; readonly onValide: (v: string) => void }): ReactNode => (
  <select ref={useValeur<HTMLSelectElement>(valeur || (commun ? '' : 'georgia'), onValide)}>
    {commun && <option value="">Comme la vidéo</option>}
    {POLICES.map(([usage, L]) => <optgroup key={usage} label={usage}>{L.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}</optgroup>)}
    {importees.length > 0 && <optgroup label="Mes polices">{importees.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}</optgroup>}
  </select>
);
/** bouton qui ouvre le choix d'un fichier */
export const BoutonFichier = ({ nom, formats, classe, onFichier }: { readonly nom: string; readonly formats: string; readonly classe?: string; readonly onFichier: (f: File) => void }): ReactNode => {
  const ref = useRef<HTMLInputElement>(null);
  return <><button type="button" className={classe} onClick={() => ref.current?.click()}>{nom}</button>
    <input ref={ref} type="file" accept={formats} hidden onChange={(e) => {
      const f = e.target.files?.[0];
      if (f) onFichier(f);
      e.target.value = ''; // le même fichier peut être choisi deux fois de suite
    }} /></>;
};

/** Police, taille, couleur, contour et fond d'un texte (carton ou légende) ; defaut : ce qui s'affiche quand rien n'est réglé */
export const ReglagesTexte = ({ style, defaut, importees, onRegler }: { readonly style: StyleTexte; readonly defaut: StyleComplet; readonly importees: readonly PoliceImportee[]; readonly onRegler: (v: StyleTexte) => void }): ReactNode => {
  const nombre = (cle: 'taille' | 'contour' | 'opacite', min: number, max: number): ReactNode =>
    <Nombre valeur={style[cle] ?? defaut[cle]} min={min} max={max} onFrappe={(v) => { if (v !== '') onRegler({ [cle]: nombreBorne(v, min, max, defaut[cle]) }); }} />;
  const teinte = (cle: 'couleur' | 'contourCouleur' | 'cadreCouleur'): ReactNode => <Teinte valeur={teinteOuDefaut(style[cle], defaut[cle])} onValide={(v) => { onRegler({ [cle]: v }); }} />;
  const cadre = style.cadre || defaut.cadre;
  return <>
    <Ligne><Champ nom="Police"><ChoixPolice valeur={style.police ?? ''} importees={importees} commun onValide={(police) => { onRegler({ police }); }} /></Champ><Champ nom="Taille (%)">{nombre('taille', 40, 250)}</Champ><Champ nom="Couleur du texte">{teinte('couleur')}</Champ></Ligne>
    <Case valeur={!!style.gras} onValide={(gras) => { onRegler({ gras }); }}>Titre en gras</Case>
    <Ligne><Champ nom="Contour (0 à 10)">{nombre('contour', 0, 10)}</Champ><Champ nom="Couleur du contour">{teinte('contourCouleur')}</Champ></Ligne>
    <Ligne><Champ nom="Fond du texte"><Choix liste={CHOIX_VIDEO.cadres} valeur={cadre} onValide={(v) => { onRegler({ cadre: v }); }} /></Champ>
      {cadre !== 'aucun' && <><Champ nom="Couleur du fond">{teinte('cadreCouleur')}</Champ><Champ nom="Opacité (%)">{nombre('opacite', 0, 100)}</Champ></>}</Ligne>
  </>;
};

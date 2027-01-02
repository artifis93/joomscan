/* Panneaux du plan 2D : historique, arrondis des coins, renfoncement. Ils montrent ce qu'ils reçoivent et annoncent ce que l'utilisateur fait. */
import { useRef, type ReactNode } from 'react';
import { ChampDeFiche, useRemplir } from '../react/champs.tsx';

/* ---- historique ---- */
export interface EtatVu { readonly l: string; readonly t: string; readonly im: string }
const SIGNES: Readonly<Record<string, string>> = { Fen: '▭', Ouv: '⇆', Rec: '▢', Mur: '▬', Ron: '◯', Dép: '✥', Red: '⤡', Pl: '✒', Emp: '▣', Rep: '┼', Ali: '☰', Piv: '↻', Mir: '⇋', Dup: '⧉', Cou: '◧', Ouvrir: '📂' };
function Signe({ nom }: { readonly nom: string }): ReactNode {
  if (nom.startsWith('Instantané')) return '📷';
  if (/fenêtre/i.test(nom)) return <span style={{ color: '#1a6fe0' }}>▭</span>;
  if (nom.startsWith('Supprimer')) return '✕';
  return Object.entries(SIGNES).find(([debut]) => nom.startsWith(debut))?.[1] ?? '•';
}
export const HistoriquePlan = (p: { readonly instantanes: readonly EtatVu[]; readonly etats: readonly EtatVu[]; readonly courant: number; readonly onInstantane: (i: number) => void; readonly onEtat: (i: number) => void }): ReactNode => (
  <>
    {p.instantanes.map((e, i) => <div key={`s${String(i)}`} className="hr hs" data-s={i} title="Instantané — cliquez pour revenir à cet état" onClick={() => { p.onInstantane(i); }}><img src={e.im || undefined} alt="" /><b>{e.l}</b><small>{e.t}</small></div>)}
    {p.etats.map((e, i) => <div key={i} className={`hr${i === p.courant ? ' on' : i > p.courant ? ' fu' : ''}`} data-i={i} title="Cliquez pour revenir à cet état" onClick={() => { p.onEtat(i); }}><img src={e.im || undefined} alt="" /><i>{i === 0 ? '⌂' : <Signe nom={e.l} />}</i><b>{e.l}</b><small>{e.t}</small></div>)}
  </>
);

/* ---- arrondis ---- */
type Sorte = 'a' | 'i' | 'c';
interface CoinVu { readonly r: number; readonly sorte: Sorte }
export interface ReglagesArrondis {
  readonly coins: readonly CoinVu[];
  /** forme à quatre coins : numéros des coins en haut à gauche, en haut à droite, en bas à gauche, en bas à droite */ readonly places?: readonly number[] | undefined;
  /** un réglage s'applique à tous les coins */ readonly lies: boolean; readonly inactif: boolean;
  readonly onLier: () => void; readonly onRayon: (coin: number, rayon: string) => void; readonly onSorte: (coin: number, sorte: string) => void;
}
const MAXI = 12, virgule = (v: number): string => String(Math.round(v * 100) / 100).replace('.', ',');
const Coin = ({ i, c, p }: { readonly i: number; readonly c: CoinVu; readonly p: ReglagesArrondis }): ReactNode => {
  /* pas réécrit pendant qu'on y tape ; une valeur validée l'est toujours (refusée ou ramenée au maximum, elle se corrige) */
  const valide = useRef(false), rayon = useRemplir<HTMLInputElement>(c, (e) => {
    if (valide.current || document.activeElement !== e) e.value = virgule(c.r);
    e.onchange = () => {
      valide.current = true;
      p.onRayon(i, e.value);
      valide.current = false;
    };
  }), sorte = useRemplir<HTMLSelectElement>(c, (e) => {
    e.value = c.sorte;
    e.onchange = () => { p.onSorte(i, e.value); };
  });
  return <><input ref={rayon} data-ci={i} type="text" inputMode="decimal" title="Rayon en mètres" disabled={p.inactif} /><select ref={sorte} data-ct={i} title="Forme de l’arrondi" disabled={p.inactif}><option value="a">Arrondi</option><option value="i">Inversé</option><option value="c">Chanfrein</option></select></>;
};
const DessinCoin = ({ place }: { readonly place: number }): ReactNode => <svg width="16" height="16" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" fill="none" stroke="#888" strokeWidth="1.6" /><rect x={place % 2 ? 10 : 1} y={place > 1 ? 10 : 1} width="5" height="5" fill="#2f6fe0" /></svg>;
const Chaine = ({ p, titre, ligne }: { readonly p: ReglagesArrondis; readonly titre: string; readonly ligne?: boolean }): ReactNode => <button type="button" className={p.lies ? 'lk on' : 'lk'} title={titre} disabled={p.inactif} onClick={p.onLier} style={ligne ? { gridRow: 'auto', height: 24 } : undefined}>{p.lies ? '🔗' : '⛓'}</button>;
const QuatreCoins = ({ p, places }: { readonly p: ReglagesArrondis; readonly places: readonly number[] }): ReactNode => {
  const coin = (place: number): ReactNode => { const i = places[place] ?? 0, c = p.coins[i]; return c && <span className="crc"><DessinCoin place={place} /><Coin i={i} c={c} p={p} /></span>; };
  return <div className="g4">{coin(0)}<Chaine p={p} titre={p.lies ? 'Coins liés : un réglage s’applique aux 4 coins (cliquer pour les délier)' : 'Coins indépendants (cliquer pour les lier)'} />{coin(1)}{coin(2)}{coin(3)}</div>;
};
export const ArrondisDesCoins = (p: ReglagesArrondis): ReactNode => (
  <>
    <div className="lbl">Options d’arrondi — rayon (m) et forme de chaque coin</div>
    {p.places ? <QuatreCoins p={p} places={p.places} /> : p.coins.length > MAXI ? <small>Trop de coins pour un réglage un par un ({p.coins.length}).</small>
      : <><div className="row"><Chaine p={p} titre="Lier / délier les coins" ligne /><span>{p.lies ? 'Coins liés' : 'Coins indépendants'}</span></div><div className="gn">{p.coins.map((c, i) => <div key={i} className="row"><b>Coin {i + 1}</b><Coin i={i} c={c} p={p} /></div>)}</div></>}
    <small>Dans le plan : glissez un petit rond d’un coin vers l’intérieur (flèche noire : tous les coins, flèche blanche : ce coin seulement). Alt+clic sur un rond : arrondi → inversé → chanfrein.</small>
  </>
);

/* ---- renfoncement ---- */
export interface ReglagesRenfoncementVus {
  /** la pièce est une forme de base */ readonly possible: boolean; /** réglages d'un renfoncement choisi, sinon du prochain */ readonly choisi: boolean; readonly outil: boolean;
  readonly w: string; readonly d: string; /** place sur le mur, depuis son milieu */ readonly c: string; readonly sens: number;
  readonly onMesure: (champ: 'w' | 'd' | 'c', valeur: string) => void; readonly onSens: (sens: number) => void; readonly onOutil: () => void; readonly onSupprimer: () => void;
}
export const ReglagesRenfoncement = (p: ReglagesRenfoncementVus): ReactNode => {
  const mesure = (id: string, nom: string, k: 'w' | 'd' | 'c', cache = false): ReactNode => <ChampDeFiche c={{ type: 'nombre', id, nom, cache, valeur: p[k], virgule: true, tenir: true, onValide: (v) => { p.onMesure(k, v); } }} />;
  return (
    <>
      <div className="lbl"><b /><span id="pxnt">{p.choisi ? 'Renfoncement choisi' : 'Renfoncement'}</span></div>
      <div className="lbl small" id="pxni">{!p.possible ? 'Disponible sur une pièce de forme de base.' : p.choisi ? 'Glissez-le dans le plan pour le déplacer le long du mur. Les fenêtres et les tableaux restent en place.'
        : 'Réglages du prochain renfoncement. Outil Renfoncement (R), puis clic sur un mur. Cliquez un renfoncement existant pour le modifier.'}</div>
      <div className="wg">
        {mesure('pxnw', 'Largeur (m)', 'w')}{mesure('pxnd', 'Profondeur (m)', 'd')}{mesure('pxnc', 'Décalage sur le mur (m)', 'c', !p.choisi)}
        <ChampDeFiche c={{ type: 'choix', id: 'pxns', nom: 'Sens', valeur: String(p.sens), options: [['1', 'Vers l’extérieur (alcôve)'], ['-1', 'Vers l’intérieur (avancée)']], onValide: (v) => { p.onSens(Number(v)); } }} />
        <div className="bt"><button type="button" id="pxnadd" className={p.outil ? 'on' : undefined} title="Outil Renfoncement : cliquez ensuite sur un mur du plan" onClick={p.onOutil}>＋ Renfoncement</button><button type="button" className="dl" id="pxndel" title="Supprimer le renfoncement : le mur redevient droit (Suppr)" hidden={!p.choisi} onClick={p.onSupprimer}>Supprimer</button></div>
      </div>
    </>
  );
};

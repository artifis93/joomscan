/* Volet de réglages : une phrase, puis des cartes de champs. Commun aux onglets de réglages de la salle. */
import type { ReactNode } from 'react';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';
import { Icone, type Dessin } from '../react/icones.tsx';

/** phrase sous un champ ; « attention » : mise en garde */
interface Note { readonly type: 'note'; readonly id: string; readonly texte: string; readonly attention?: boolean }
/** champs réunis sous un petit titre ; le titre disparaît avec le dernier champ montré */
interface Groupe { readonly type: 'groupe'; readonly id: string; readonly titre: string; readonly champs: readonly Champ[] }
/** champs côte à côte */
interface Rangee { readonly type: 'rangee'; readonly id: string; readonly champs: readonly Champ[] }
type Element = Champ | Note | Groupe | Rangee;
export interface Carte { readonly titre: string; readonly dessin: Dessin; readonly cache?: boolean; readonly contenu: readonly Element[] }
export interface Volet { readonly aide: string; readonly cartes: readonly Carte[] }

const Contenu = ({ c }: { readonly c: Element }): ReactNode => {
  switch (c.type) {
    case 'note': return <p id={c.id} className={c.attention ? 'nt at' : 'nt'} hidden={!c.texte}>{c.texte}</p>;
    case 'groupe': return <div id={c.id} className="rfg" hidden={c.champs.every((x) => x.cache)}><b>{c.titre}</b>{c.champs.map((x) => <ChampDeFiche key={x.id} c={x} />)}</div>;
    case 'rangee': return <div id={c.id} className="rwf">{c.champs.map((x) => <ChampDeFiche key={x.id} c={x} />)}</div>;
    default: return <ChampDeFiche c={c} />;
  }
};
export const VoletReglages = (p: Volet): ReactNode => (
  <>
    <p className="ds">{p.aide}</p>
    {p.cartes.map((c) => <div key={c.titre} className="cd2" hidden={c.cache}><h4><Icone nom={c.dessin} />{c.titre}</h4>{c.contenu.map((x) => <Contenu key={x.id} c={x} />)}</div>)}
  </>
);

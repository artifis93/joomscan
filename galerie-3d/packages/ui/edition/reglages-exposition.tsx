/* Réglages, onglet « Expo » : nom, peintre, année, textes d'introduction et de présentation, adresse pour les demandes */
import type { ReactNode } from 'react';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';
import { html, type HtmlSur } from '../react/commun.tsx';
import { Icone } from '../react/icones.tsx';

interface Exposition {
  /** nom, peintre, année */
  readonly champs: readonly Champ[];
  readonly email: Champ;
  /** présentation mise en forme ; vide s'il n'y en a pas */
  readonly presentation: HtmlSur;
  readonly onPresentation: () => void;
  readonly onIntroduction: () => void;
  readonly onApercuIntroduction: () => void;
}
const SANS_TEXTE = '<i class="e">Aucune présentation pour l’instant. Cliquez pour l’écrire : le propos de l’exposition, l’artiste, la démarche…</i>';

export const ReglagesExposition = (p: Exposition): ReactNode => (
  <>
    <p className="ds">Informations affichées à l’accueil de l’exposition.</p>
    <div className="cd2">
      <h4><Icone nom="expo" />Exposition</h4>
      {p.champs.map((c) => <ChampDeFiche key={c.id} c={c} />)}
      <div className="rw3" id="intro_bt">
        <button type="button" id="intro_ed" title="Le texte affiché pendant le chargement de la galerie" onClick={p.onIntroduction}>✎ Texte d’introduction</button>
        <button type="button" id="intro_vu" onClick={p.onApercuIntroduction}>Aperçu</button>
      </div>
      <div className="prw">
        <span className="pl">Présentation</span>
        <div className="prv" tabIndex={0} role="button" title="Cliquer pour écrire ou modifier la présentation" onClick={p.onPresentation}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onPresentation(); } }} {...html(p.presentation || SANS_TEXTE)} />
        <button type="button" className="peb" id="pae" onClick={p.onPresentation}>✎ Écrire / modifier la présentation</button>
      </div>
      <ChampDeFiche c={p.email} />
    </div>
  </>
);

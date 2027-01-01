import { renderToStaticMarkup as rendre } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FenetreAide } from './aide.tsx';
import { FenetreAPropos, type APropos } from './a-propos.tsx';
import { PanneauFicheOeuvre, type FicheOeuvre } from './fiche-oeuvre.tsx';
import { BoutonsOeuvres } from './barre-oeuvres.tsx';
import { FenetreListeOeuvres } from './liste-oeuvres.tsx';
import { MenuVisiteur } from './menu.tsx';

const rien = (): void => undefined;
const APROPOS: APropos = { titre: 'Formes', artiste: 'Ana', annee: '2026', texte: '<p>Un <b>texte</b></p>', compte: '2 œuvres', visitable: true,
  mots: { fermer: 'Fermer', liste: 'Liste', visite: 'Visite' }, onFermer: rien, onListe: rien, onVisite: rien };
const FICHE: FicheOeuvre = { image: 'a.jpg', artiste: '', titre: 'Un & <b>', annee: '2025', lignes: [{ avant: 'Huile, ', dimensions: '80 x 60 cm', apres: ', Paris' }], texte: [], prix: null,
  lien: null, courriel: null, son: null, fermer: 'Fermer', onSon: rien, onFermer: rien };

describe('fenêtres du visiteur', () => {
  it('« À propos » : artiste, année, présentation, boutons', () => {
    const h = rendre(<FenetreAPropos {...APROPOS} />);
    expect(h).toContain('<div class="who"><b>Ana</b> · 2026</div>');
    expect(h).toContain('<div class="txt"><p>Un <b>texte</b></p></div>');
    expect(h).toContain('data-g="tour"');
  });
  it('« À propos » sans œuvre ni présentation : pas de bouton ni de bloc vide', () => {
    const h = rendre(<FenetreAPropos {...APROPOS} artiste="" annee="" texte="" visitable={false} />);
    expect(h).not.toMatch(/who|txt|data-g/);
  });
  it('fiche : un texte du projet n’est jamais pris pour du code', () => {
    const h = rendre(<PanneauFicheOeuvre {...FICHE} />);
    expect(h).toContain('<b>Un &amp; &lt;b&gt;,</b> 2025');
    expect(h).toContain('– Huile, <b>80 x 60 cm</b>, Paris');
  });
  it('fiche : sans site, courriel ni audio, leurs boutons sont cachés et vides', () => {
    const h = rendre(<PanneauFicheOeuvre {...FICHE} />);
    for (const id of ['cu', 'cq', 'ca_son']) expect(h).toMatch(new RegExp(`id="${id}"[^>]*hidden=""`));
    expect(h).not.toMatch(/<a [^>]*href/);
  });
  it('fiche : prix nommé, ou seul en gras', () => {
    expect(rendre(<PanneauFicheOeuvre {...FICHE} prix={{ nom: 'Prix :', valeur: '12 €' }} />)).toContain('<b>Prix :</b> 12 €');
    expect(rendre(<PanneauFicheOeuvre {...FICHE} prix={{ nom: '', valeur: 'Collection' }} />)).toContain('<b>Collection</b>');
  });
  it('liste : numéros, dimensions, casque', () => {
    const h = rendre(<FenetreListeOeuvres titre="Œuvres" fermer="Fermer" oeuvres={[{ cle: 'a', image: 'a.jpg', titre: 'A', h: '80', l: '60', audio: true }]} onChoisir={rien} onFermer={rien} />);
    expect(h).toContain('<b>1. A</b><br/><small>80 x 60 cm · 🎧</small>');
  });
  it('aide : toutes les lignes dans la langue demandée', () => {
    const h = rendre(<FenetreAide mot={(c) => `[${c}]`} fermer="Close" onFermer={rien} />);
    for (const c of ['how', 'h1', 'h2', 'h3', 'h4', 'kb', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6']) expect(h).toContain(`[${c}]`);
  });
  it('menu : pendant la visite guidée, le bouton l’arrête ; langue choisie marquée', () => {
    const h = rendre(<MenuVisiteur langue="en" visite mot={(c) => `[${c}]`} fermer="Close" onAction={rien} onLangue={rien} onFermer={rien} />);
    expect(h).toContain('data-a="tour" class="on" aria-label="[stop]" title="[stop]"');
    expect(h).toContain('<a data-l="en" class="on">EN</a><a data-l="fr">FR</a>');
  });
  it('boutons des œuvres : audio et lien seulement s’ils existent', () => {
    const mots = { precedente: 'P', suivante: 'S', lien: 'L' };
    const h = rendre(<BoutonsOeuvres mots={mots} son={null} lien={false} onPas={rien} onSon={rien} onLien={rien} />);
    expect(h).toMatch(/id="wa" hidden=""/);
    expect(h).toMatch(/id="wl" hidden=""/);
    expect(rendre(<BoutonsOeuvres mots={mots} son={{ nom: 'Pause', joue: true }} lien onPas={rien} onSon={rien} onLien={rien} />)).toContain('class="rb joue"');
  });
});

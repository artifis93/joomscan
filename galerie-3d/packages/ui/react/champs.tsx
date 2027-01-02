/* Champs des fiches de réglages. Un champ montre la valeur reçue et annonce ce que l'utilisateur écrit.
   Ils ne sont pas « contrôlés » au sens de React, pour deux raisons : une valeur refusée ou arrondie ne doit pas effacer ce qu'on est en train de taper
   (« 0 » doit pouvoir précéder « ,5 »), et React n'a pas l'événement « valeur validée » (Entrée, champ quitté) du navigateur. La valeur est donc écrite
   dans le champ quand la fiche est remplie, et les deux événements du navigateur sont branchés directement. */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { codeRvb, lireCouleur, PALETTE } from './couleurs.ts';
import { Icone, type Dessin } from './icones.tsx';

interface Base { readonly id: string; readonly nom: string; readonly cache?: boolean; /** bulle montrée au survol */ readonly aide?: string }
type Recevoir = (valeur: string) => void;
export type Champ =
  | (Base & { readonly type: 'nombre'; readonly valeur: number | string; readonly min?: number; readonly max?: number; readonly pas?: number | 'any'; readonly inactif?: boolean; /** pas réécrit pendant qu'on y tape : la fiche est remplie à chaque frappe */ readonly tenir?: boolean; /** affiché avec une virgule, sans flèches */ readonly virgule?: boolean;
    /** à chaque frappe */ readonly onFrappe?: Recevoir; /** Entrée, ou champ quitté */ readonly onValide?: Recevoir; readonly onEntree?: () => void })
  | (Base & { readonly type: 'curseur'; readonly valeur: number; readonly min: number; readonly max: number; readonly pas: number; /** sans la valeur écrite à côté */ readonly sansNombre?: boolean; readonly onFrappe: Recevoir; /** curseur lâché */ readonly onValide?: () => void })
  /** « large » : sous son nom, sur toute la largeur ; « propositions » : mots proposés à la frappe */
  | (Base & { readonly type: 'texte'; readonly valeur: string; /** adresse e-mail */ readonly email?: boolean; readonly inactif?: boolean; /** pas réécrit pendant qu'on y tape */ readonly tenir?: boolean; readonly large?: boolean; readonly invite?: string; readonly langue?: string; readonly propositions?: readonly string[]; readonly onFrappe: Recevoir })
  /** texte de plusieurs lignes ; « gras » : bouton qui entoure la sélection de ** */
  | (Base & { readonly type: 'texteLong'; readonly valeur: string; readonly langue?: string; readonly gras?: boolean; readonly onFrappe: Recevoir })
  | (Base & { readonly type: 'choix'; readonly valeur: string; /** « inactif » : ni montré ni possible */ readonly options: readonly (readonly [valeur: string, nom: string, inactif?: boolean])[]; /** choix rangés sous un titre, après les autres */ readonly familles?: readonly { readonly nom: string; readonly options: readonly (readonly [valeur: string, nom: string])[] }[]; readonly onValide: Recevoir })
  | (Base & { readonly type: 'couleur'; readonly valeur: string; readonly inactif?: boolean; /** pendant le choix */ readonly onFrappe?: Recevoir; /** couleur choisie */ readonly onValide?: Recevoir })
  | (Base & { readonly type: 'bouton'; readonly dessin?: Dessin; readonly danger?: boolean; readonly principal?: boolean; readonly inactif?: boolean; readonly titre?: string; readonly onClic: () => void })
  | (Base & { readonly type: 'case'; readonly valeur: boolean; readonly inactif?: boolean; readonly onValide: (coche: boolean) => void })
  /** aperçu d'un texte mis en forme, ligne par ligne ; le toucher ouvre l'éditeur */
  | (Base & { readonly type: 'lignes'; readonly fond: string; readonly lignes: readonly { readonly texte: string; readonly style: CSSProperties }[]; readonly onClic: () => void })
  /** bouton qui ouvre le choix d'une image ou d'un fichier ; « fichier » : nom du champ caché */
  | (Base & { readonly type: 'image'; readonly dessin?: Dessin; readonly principal?: boolean; readonly fichier: string; /** formats proposés ; absent : toutes les images */ readonly formats?: string; readonly onImage: (image: File) => void })
  /** place laissée vide : l'ancien code y range ses propres réglages */
  | (Base & { readonly type: 'place' });
type De<T extends Champ['type']> = Extract<Champ, { type: T }>;

/** écrit la valeur et branche les événements à chaque remplissage de la fiche (« champ » est alors un nouvel objet), pas quand on change d'onglet */
export function useRemplir<E extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(champ: object, remplir: (element: E) => void): RefObject<E | null> {
  const ref = useRef<E>(null), dernier = useRef<object>(null);
  useLayoutEffect(() => {
    if (!ref.current || dernier.current === champ) return;
    dernier.current = champ;
    remplir(ref.current);
  });
  return ref;
}
const Etiquette = ({ c, classe, children }: { readonly c: Base; readonly classe?: string | undefined; readonly children: ReactNode }): ReactNode => <label id={`${c.id}l`} className={classe} hidden={c.cache} title={c.aide}>{c.nom}{children}</label>;

const Nombre = ({ c }: { readonly c: De<'nombre'> }): ReactNode => {
  const ref = useRemplir<HTMLInputElement>(c, (e) => {
    if (!c.tenir || document.activeElement !== e) e.value = c.virgule ? String(c.valeur).replace('.', ',') : String(c.valeur);
    e.oninput = () => c.onFrappe?.(e.value);
    e.onchange = () => c.onValide?.(e.value);
    e.onfocus = () => c.onEntree?.();
  });
  return <Etiquette c={c}><input ref={ref} id={c.id} {...(c.virgule ? { inputMode: 'decimal' } : { type: 'number', min: c.min, max: c.max, step: c.pas })} disabled={c.inactif} /></Etiquette>;
};
const Texte = ({ c }: { readonly c: De<'texte'> }): ReactNode => {
  const ref = useRemplir<HTMLInputElement>(c, (e) => {
    if (!c.tenir || document.activeElement !== e) e.value = c.valeur;
    e.oninput = () => { c.onFrappe(e.value); };
  }), liste = c.propositions ? `${c.id}_p` : undefined;
  return <><Etiquette c={c} classe={c.large ? 'w1' : undefined}><input ref={ref} id={c.id} placeholder={c.invite} lang={c.langue} list={liste} disabled={c.inactif} {...(c.email && { type: 'email', autoCapitalize: 'off', spellCheck: false })} /></Etiquette>{c.propositions && <datalist id={liste}>{c.propositions.map((m) => <option key={m}>{m}</option>)}</datalist>}</>;
};
const TexteLong = ({ c }: { readonly c: De<'texteLong'> }): ReactNode => {
  const ref = useRemplir<HTMLTextAreaElement>(c, (e) => {
    e.value = c.valeur;
    e.oninput = () => { c.onFrappe(e.value); };
  });
  const mettreEnGras = (): void => {
    const e = ref.current;
    if (!e || e.selectionStart === e.selectionEnd) return;
    e.setRangeText(`**${e.value.slice(e.selectionStart, e.selectionEnd)}**`);
    e.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return <><Etiquette c={c} classe="w1"><textarea ref={ref} id={c.id} rows={3} lang={c.langue} /></Etiquette>{c.gras && <button id={`${c.id}b`} type="button" onClick={mettreEnGras}><b>B</b> mettre la sélection en gras</button>}</>;
};
const Curseur = ({ c }: { readonly c: De<'curseur'> }): ReactNode => {
  const dit = useRef<HTMLOutputElement>(null), ref = useRemplir<HTMLInputElement>(c, (e) => {
    const montrer = (): void => { if (dit.current) dit.current.value = e.value; };
    e.value = String(c.valeur);
    montrer();
    e.oninput = () => { montrer(); c.onFrappe(e.value); };
    e.onchange = () => c.onValide?.();
  });
  const barre = <input ref={ref} id={c.id} type="range" min={c.min} max={c.max} step={c.pas} />;
  return <Etiquette c={c}>{c.sansNombre ? barre : <span className="cur">{barre}<output ref={dit} /></span>}</Etiquette>;
};
const Choix = ({ c }: { readonly c: De<'choix'> }): ReactNode => {
  const ref = useRemplir<HTMLSelectElement>(c, (e) => {
    e.value = c.valeur;
    e.onchange = () => { c.onValide(e.value); };
  });
  return <Etiquette c={c}><select ref={ref} id={c.id}>{c.options.map(([v, n, non]) => <option key={v} value={v} hidden={non} disabled={non}>{n}</option>)}{c.familles?.map((f) => <optgroup key={f.nom} label={f.nom}>{f.options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</optgroup>)}</select></Etiquette>;
};
const Case = ({ c }: { readonly c: De<'case'> }): ReactNode => {
  const ref = useRemplir<HTMLInputElement>(c, (e) => {
    e.checked = c.valeur;
    e.onchange = () => { c.onValide(e.checked); };
  });
  return <Etiquette c={c} classe="ck"><input ref={ref} id={c.id} type="checkbox" disabled={c.inactif} /></Etiquette>;
};
const Lignes = ({ c }: { readonly c: De<'lignes'> }): ReactNode => (
  <div id={c.id} hidden={c.cache}><div className="pv" title={c.nom} style={{ background: c.fond }} onClick={c.onClic}>{c.lignes.map((l, i) => <p key={i} style={l.style}>{l.texte || '\u00a0'}</p>)}</div></div>
);
/** carrés proposés, sélecteur du navigateur, codes hexadécimal et RVB */
const Couleur = ({ c }: { readonly c: De<'couleur'> }): ReactNode => {
  const hexa = useRef<HTMLInputElement>(null), rvb = useRef<HTMLInputElement>(null), carres = useRef<HTMLDivElement>(null);
  const accorder = (v: string): void => {
    if (hexa.current) hexa.current.value = v;
    if (rvb.current) rvb.current.value = codeRvb(v);
    carres.current?.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.title === v));
  };
  const ref = useRemplir<HTMLInputElement>(c, (e) => {
    if (document.activeElement !== e) e.value = c.valeur;
    accorder(e.value);
    e.oninput = () => { accorder(e.value); c.onFrappe?.(e.value); };
    e.onchange = () => c.onValide?.(e.value);
  });
  const poser = (v: string): void => {
    const e = ref.current;
    if (!e) return;
    e.value = v;
    for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true }));
  };
  const valider = (e: HTMLInputElement): void => {
    const v = lireCouleur(e.value);
    if (v && v !== ref.current?.value) { poser(v); return; }
    accorder(ref.current?.value ?? '#000000');
    if (v) return;
    e.classList.add('bad');
    setTimeout(() => { e.classList.remove('bad'); }, 700);
  };
  const code = (r: RefObject<HTMLInputElement | null>, classe: string, place: string, titre: string, nom: string, max?: number): ReactNode => (
    <input ref={r} className={classe} placeholder={place} title={titre} aria-label={nom} maxLength={max} disabled={c.inactif} onBlur={(e) => { valider(e.currentTarget); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); valider(e.currentTarget); } e.stopPropagation(); }} />
  );
  return (
    <Etiquette c={c} classe="cl">
      <div className="cw">
        <div className="cws" ref={carres}>{PALETTE.map((v) => <button key={v} type="button" className="sw2" style={{ background: v }} title={v} aria-label={v} disabled={c.inactif} onClick={() => { poser(v); }} />)}</div>
        <div className="cwr">
          <input ref={ref} id={c.id} type="color" data-cw="1" disabled={c.inactif} />
          {code(hexa, 'cwh', '#RRGGBB', 'Code hexadécimal (#RRGGBB)', 'Code hexadécimal', 7)}
          {code(rvb, 'cwg', 'R, V, B', 'Code RVB : rouge, vert, bleu (0 à 255)', 'Code RVB')}
        </div>
      </div>
    </Etiquette>
  );
};
const ChoixImage = ({ c }: { readonly c: De<'image'> }): ReactNode => {
  const ref = useRemplir<HTMLInputElement>(c, (e) => {
    e.onchange = () => {
      const f = e.files?.[0];
      e.value = ''; // la même image peut être choisie deux fois de suite
      if (f) c.onImage(f);
    };
  });
  return <><button type="button" id={c.id} className={c.principal ? 'pri' : undefined} hidden={c.cache} onClick={() => ref.current?.click()}><Icone nom={c.dessin ?? 'oeuvres'} />{c.nom}</button><input ref={ref} id={c.fichier} type="file" accept={c.formats ?? 'image/*'} hidden /></>;
};
export const ChampDeFiche = ({ c }: { readonly c: Champ }): ReactNode => {
  switch (c.type) {
    case 'nombre': return <Nombre c={c} />;
    case 'texte': return <Texte c={c} />;
    case 'texteLong': return <TexteLong c={c} />;
    case 'curseur': return <Curseur c={c} />;
    case 'choix': return <Choix c={c} />;
    case 'case': return <Case c={c} />;
    case 'lignes': return <Lignes c={c} />;
    case 'couleur': return <Couleur c={c} />;
    case 'image': return <ChoixImage c={c} />;
    case 'bouton': return <button type="button" id={c.id} className={c.danger ? 'dg' : c.principal ? 'pri' : undefined} disabled={c.inactif} title={c.titre} hidden={c.cache} onClick={c.onClic}>{c.dessin && <Icone nom={c.dessin} />}{c.nom}</button>;
    case 'place': return <div id={c.id} hidden={c.cache} />;
  }
};

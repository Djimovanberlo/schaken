import { BORD_GROOTTE, KLEUR_GEEL, KLEUR_PAARS } from "./constanten";

const KLEUREN = { g: KLEUR_GEEL, p: KLEUR_PAARS };

// "e4" -> { rij: 4, kolom: 4 }
export function vak(naam) {
  return { rij: 8 - Number(naam[1]), kolom: naam.charCodeAt(0) - 97 };
}

export function naam({ rij, kolom }) {
  return String.fromCharCode(97 + kolom) + (8 - rij);
}

// stukken: { e4: "g paard", d8: "p koning" }; g = geel, p = paars
export function staatMet(stukken, overrides = {}) {
  const bord = new Array(BORD_GROOTTE)
    .fill(null)
    .map(() => new Array(BORD_GROOTTE).fill(null));

  Object.entries(stukken).forEach(([plek, omschrijving]) => {
    const [k, soort] = omschrijving.split(" ");
    const { rij, kolom } = vak(plek);
    bord[rij][kolom] = { kleur: KLEUREN[k], soort };
  });

  return {
    bord,
    aanDeBeurt: KLEUR_GEEL,
    rokade: {
      [KLEUR_GEEL]: { kort: false, lang: false },
      [KLEUR_PAARS]: { kort: false, lang: false },
    },
    enPassantDoel: null,
    geslagen: { [KLEUR_GEEL]: [], [KLEUR_PAARS]: [] },
    ...overrides,
  };
}

export function zettenVan(zoekFunctie, staat, plek) {
  const { rij, kolom } = vak(plek);
  return zoekFunctie(staat, rij, kolom).map(naam).sort();
}

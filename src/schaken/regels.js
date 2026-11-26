import { BORD_GROOTTE, KLEUR_GEEL, KLEUR_PAARS } from "./constanten";

const ACHTERSTE_RIJ = [
  "toren",
  "paard",
  "loper",
  "dame",
  "koning",
  "loper",
  "paard",
  "toren",
];

export function andereSpeler(kleur) {
  return kleur === KLEUR_GEEL ? KLEUR_PAARS : KLEUR_GEEL;
}

const DIAGONALEN = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const RECHTEN = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
const PAARD_SPRONGEN = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

// Stappers zetten één keer, glijders zo ver als het bord vrij is
const STAPPERS = {
  koning: [...DIAGONALEN, ...RECHTEN],
  paard: PAARD_SPRONGEN,
};
const GLIJDERS = {
  loper: DIAGONALEN,
  toren: RECHTEN,
  dame: [...DIAGONALEN, ...RECHTEN],
};

// Gele pionnen lopen omhoog (rij wordt kleiner), paarse omlaag
export function voorwaartsRichting(kleur) {
  return kleur === KLEUR_GEEL ? -1 : 1;
}

function beginRijPion(kleur) {
  return kleur === KLEUR_GEEL ? 6 : 1;
}

function opBord(rij, kolom) {
  return rij >= 0 && rij < BORD_GROOTTE && kolom >= 0 && kolom < BORD_GROOTTE;
}

// Alle vakjes die dit stuk bereikt, niet-pionnen: leeg of met een vijand
function zoekBewegingen(bord, rij, kolom) {
  const stuk = bord[rij][kolom];
  const vakken = [];

  const probeer = (r, k) => {
    if (!opBord(r, k)) return false;
    const doel = bord[r][k];
    if (doel?.kleur === stuk.kleur) return false;
    vakken.push({ rij: r, kolom: k });
    return !doel;
  };

  STAPPERS[stuk.soort]?.forEach(([dRij, dKolom]) => {
    probeer(rij + dRij, kolom + dKolom);
  });

  GLIJDERS[stuk.soort]?.forEach(([dRij, dKolom]) => {
    let r = rij + dRij;
    let k = kolom + dKolom;
    while (probeer(r, k)) {
      r += dRij;
      k += dKolom;
    }
  });

  return vakken;
}

function pionSlagVakken(bord, rij, kolom) {
  const stuk = bord[rij][kolom];
  const r = rij + voorwaartsRichting(stuk.kleur);
  return [kolom - 1, kolom + 1]
    .filter((k) => opBord(r, k))
    .map((k) => ({ rij: r, kolom: k }));
}

function aanvalsVakken(bord, rij, kolom) {
  return bord[rij][kolom].soort === "pion"
    ? pionSlagVakken(bord, rij, kolom)
    : zoekBewegingen(bord, rij, kolom);
}

export function isAangevallen(bord, rij, kolom, doorKleur) {
  return bord.some((bordRij, r) =>
    bordRij.some(
      (stuk, k) =>
        stuk?.kleur === doorKleur &&
        aanvalsVakken(bord, r, k).some((v) => v.rij === rij && v.kolom === kolom)
    )
  );
}

export function zoekPseudoZetten(staat, rij, kolom) {
  const { bord, enPassantDoel } = staat;
  const stuk = bord[rij][kolom];

  if (stuk.soort !== "pion") {
    return zoekBewegingen(bord, rij, kolom);
  }

  const zetten = [];
  const vooruit = voorwaartsRichting(stuk.kleur);

  if (!bord[rij + vooruit]?.[kolom]) {
    zetten.push({ rij: rij + vooruit, kolom });
    if (rij === beginRijPion(stuk.kleur) && !bord[rij + 2 * vooruit][kolom]) {
      zetten.push({ rij: rij + 2 * vooruit, kolom });
    }
  }

  pionSlagVakken(bord, rij, kolom).forEach((v) => {
    const isVijand = bord[v.rij][v.kolom]?.kleur === andereSpeler(stuk.kleur);
    const isEnPassant =
      enPassantDoel?.rij === v.rij && enPassantDoel?.kolom === v.kolom;
    if (isVijand || isEnPassant) zetten.push(v);
  });

  return zetten;
}

function eindRij(kleur) {
  return kleur === KLEUR_GEEL ? 0 : BORD_GROOTTE - 1;
}

function thuisRij(kleur) {
  return kleur === KLEUR_GEEL ? 7 : 0;
}

export function vindKoning(bord, kleur) {
  for (let rij = 0; rij < BORD_GROOTTE; rij++) {
    for (let kolom = 0; kolom < BORD_GROOTTE; kolom++) {
      const stuk = bord[rij][kolom];
      if (stuk?.kleur === kleur && stuk.soort === "koning") {
        return { rij, kolom };
      }
    }
  }
  return null;
}

export function koningInSchaak(bord, kleur) {
  const koning = vindKoning(bord, kleur);
  return (
    koning !== null &&
    isAangevallen(bord, koning.rij, koning.kolom, andereSpeler(kleur))
  );
}

// Voert een zet uit op een kopie van het bord, inclusief en passant,
// rokade en promotie. Controleert niets.
function verplaats(bord, van, naar) {
  const nieuw = bord.map((rij) => [...rij]);
  const stuk = nieuw[van.rij][van.kolom];
  let geslagen = nieuw[naar.rij][naar.kolom];

  const isEnPassant = stuk.soort === "pion" && !geslagen && naar.kolom !== van.kolom;
  if (isEnPassant) {
    geslagen = nieuw[van.rij][naar.kolom];
    nieuw[van.rij][naar.kolom] = null;
  }

  nieuw[van.rij][van.kolom] = null;
  nieuw[naar.rij][naar.kolom] = stuk;

  if (stuk.soort === "koning" && Math.abs(naar.kolom - van.kolom) === 2) {
    const kort = naar.kolom > van.kolom;
    const torenKolom = kort ? 7 : 0;
    nieuw[van.rij][kort ? 5 : 3] = nieuw[van.rij][torenKolom];
    nieuw[van.rij][torenKolom] = null;
  }

  if (stuk.soort === "pion" && naar.rij === eindRij(stuk.kleur)) {
    nieuw[naar.rij][naar.kolom] = { kleur: stuk.kleur, soort: "dame" };
  }

  return { bord: nieuw, geslagen };
}

function zoekRokadeZetten(staat, rij, kolom) {
  const { bord, rokade } = staat;
  const { kleur } = bord[rij][kolom];
  const tegenstander = andereSpeler(kleur);

  if (rij !== thuisRij(kleur) || kolom !== 4) return [];
  if (isAangevallen(bord, rij, kolom, tegenstander)) return [];

  // kolommen die leeg moeten zijn, en kolommen waar de koning langs gaat
  const kanten = [
    { recht: rokade[kleur].kort, leeg: [5, 6], pad: [5, 6], doel: 6 },
    { recht: rokade[kleur].lang, leeg: [1, 2, 3], pad: [3, 2], doel: 2 },
  ];

  return kanten
    .filter(
      ({ recht, leeg, pad }) =>
        recht &&
        leeg.every((k) => !bord[rij][k]) &&
        pad.every((k) => !isAangevallen(bord, rij, k, tegenstander))
    )
    .map(({ doel }) => ({ rij, kolom: doel }));
}

export function zoekZetten(staat, rij, kolom) {
  const { bord } = staat;
  const stuk = bord[rij][kolom];

  const zetten = zoekPseudoZetten(staat, rij, kolom);
  if (stuk.soort === "koning") {
    zetten.push(...zoekRokadeZetten(staat, rij, kolom));
  }

  return zetten.filter(
    (naar) =>
      !koningInSchaak(verplaats(bord, { rij, kolom }, naar).bord, stuk.kleur)
  );
}

const TOREN_HOEKEN = [
  { rij: 7, kolom: 0, kleur: KLEUR_GEEL, kant: "lang" },
  { rij: 7, kolom: 7, kleur: KLEUR_GEEL, kant: "kort" },
  { rij: 0, kolom: 0, kleur: KLEUR_PAARS, kant: "lang" },
  { rij: 0, kolom: 7, kleur: KLEUR_PAARS, kant: "kort" },
];

export function doeZet(staat, van, naar) {
  const stuk = staat.bord[van.rij][van.kolom];
  const { bord, geslagen } = verplaats(staat.bord, van, naar);

  const rokade = {
    [KLEUR_GEEL]: { ...staat.rokade[KLEUR_GEEL] },
    [KLEUR_PAARS]: { ...staat.rokade[KLEUR_PAARS] },
  };
  if (stuk.soort === "koning") {
    rokade[stuk.kleur] = { kort: false, lang: false };
  }
  // Een toren die weggaat of op zijn hoek geslagen wordt, kan niet meer rokeren
  TOREN_HOEKEN.forEach((hoek) => {
    const raakt = [van, naar].some(
      (v) => v.rij === hoek.rij && v.kolom === hoek.kolom
    );
    if (raakt) rokade[hoek.kleur][hoek.kant] = false;
  });

  const dubbeleStap = stuk.soort === "pion" && Math.abs(naar.rij - van.rij) === 2;

  return {
    bord,
    aanDeBeurt: andereSpeler(staat.aanDeBeurt),
    rokade,
    enPassantDoel: dubbeleStap
      ? { rij: (van.rij + naar.rij) / 2, kolom: van.kolom }
      : null,
    geslagen: geslagen
      ? {
          ...staat.geslagen,
          [geslagen.kleur]: [...staat.geslagen[geslagen.kleur], geslagen.soort],
        }
      : staat.geslagen,
  };
}

export function spelStatus(staat) {
  const { bord, aanDeBeurt } = staat;
  const schaak = koningInSchaak(bord, aanDeBeurt);

  const heeftZet = bord.some((bordRij, rij) =>
    bordRij.some(
      (stuk, kolom) =>
        stuk?.kleur === aanDeBeurt && zoekZetten(staat, rij, kolom).length > 0
    )
  );

  if (heeftZet) return schaak ? "schaak" : "bezig";
  return schaak ? "schaakmat" : "pat";
}

function maakLegeRij() {
  return new Array(BORD_GROOTTE).fill(null);
}

export function maakStartStaat() {
  const bord = new Array(BORD_GROOTTE).fill(null).map(maakLegeRij);

  ACHTERSTE_RIJ.forEach((soort, kolom) => {
    bord[0][kolom] = { kleur: KLEUR_PAARS, soort };
    bord[1][kolom] = { kleur: KLEUR_PAARS, soort: "pion" };
    bord[6][kolom] = { kleur: KLEUR_GEEL, soort: "pion" };
    bord[7][kolom] = { kleur: KLEUR_GEEL, soort };
  });

  return {
    bord,
    aanDeBeurt: KLEUR_GEEL,
    rokade: {
      [KLEUR_GEEL]: { kort: true, lang: true },
      [KLEUR_PAARS]: { kort: true, lang: true },
    },
    enPassantDoel: null,
    geslagen: { [KLEUR_GEEL]: [], [KLEUR_PAARS]: [] },
  };
}

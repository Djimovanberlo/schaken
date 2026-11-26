import {
  KLEUR_GEEL,
  KLEUR_PAARS,
} from "./constanten";
import { maakStartStaat } from "./regels";

const BACK_RANK = ["toren", "paard", "loper", "dame", "koning", "loper", "paard", "toren"];

describe("maakStartStaat", () => {
  const staat = maakStartStaat();

  test("gele stukken staan onderaan", () => {
    expect(staat.bord[7].map((s) => s.soort)).toEqual(BACK_RANK);
    expect(staat.bord[7].every((s) => s.kleur === KLEUR_GEEL)).toBe(true);
    expect(staat.bord[6].every((s) => s.soort === "pion" && s.kleur === KLEUR_GEEL)).toBe(true);
  });

  test("paarse stukken staan bovenaan", () => {
    expect(staat.bord[0].map((s) => s.soort)).toEqual(BACK_RANK);
    expect(staat.bord[0].every((s) => s.kleur === KLEUR_PAARS)).toBe(true);
    expect(staat.bord[1].every((s) => s.soort === "pion" && s.kleur === KLEUR_PAARS)).toBe(true);
  });

  test("midden is leeg en geel begint", () => {
    for (let rij = 2; rij <= 5; rij++) {
      expect(staat.bord[rij].every((s) => s === null)).toBe(true);
    }
    expect(staat.aanDeBeurt).toBe(KLEUR_GEEL);
    expect(staat.enPassantDoel).toBeNull();
    expect(staat.rokade[KLEUR_GEEL]).toEqual({ kort: true, lang: true });
    expect(staat.rokade[KLEUR_PAARS]).toEqual({ kort: true, lang: true });
    expect(staat.geslagen).toEqual({ [KLEUR_GEEL]: [], [KLEUR_PAARS]: [] });
  });
});

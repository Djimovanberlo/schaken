import { KLEUR_GEEL, KLEUR_PAARS } from "./constanten";
import { isAangevallen, zoekPseudoZetten } from "./regels";
import { staatMet, vak, zettenVan } from "./testhulp";

const pseudo = (staat, plek) => zettenVan(zoekPseudoZetten, staat, plek);

describe("zoekPseudoZetten", () => {
  test("paard in het midden heeft 8 zetten, in de hoek 2", () => {
    expect(pseudo(staatMet({ e4: "g paard" }), "e4")).toHaveLength(8);
    expect(pseudo(staatMet({ a1: "g paard" }), "a1")).toEqual(["b3", "c2"]);
  });

  test("toren wordt geblokkeerd door eigen stuk en mag vijand slaan", () => {
    const staat = staatMet({ a1: "g toren", a3: "g pion", c1: "p pion" });
    expect(pseudo(staat, "a1")).toEqual(["a2", "b1", "c1"]);
  });

  test("loper en dame glijden diagonaal", () => {
    expect(pseudo(staatMet({ a1: "g loper" }), "a1")).toEqual(
      ["b2", "c3", "d4", "e5", "f6", "g7", "h8"].sort()
    );
    expect(pseudo(staatMet({ d4: "g dame" }), "d4")).toHaveLength(27);
  });

  test("koning loopt één vakje", () => {
    expect(pseudo(staatMet({ e4: "g koning" }), "e4")).toHaveLength(8);
  });

  test("pion zet één of twee stappen vanaf beginrij", () => {
    expect(pseudo(staatMet({ e2: "g pion" }), "e2")).toEqual(["e3", "e4"]);
    expect(pseudo(staatMet({ e3: "g pion" }), "e3")).toEqual(["e4"]);
    expect(pseudo(staatMet({ e7: "p pion" }), "e7")).toEqual(["e5", "e6"]);
  });

  test("pion die geblokkeerd is heeft geen zetten", () => {
    expect(pseudo(staatMet({ e2: "g pion", e3: "p pion" }), "e2")).toEqual([]);
    expect(pseudo(staatMet({ e2: "g pion", e4: "p pion" }), "e2")).toEqual(["e3"]);
  });

  test("pion slaat diagonaal maar niet recht vooruit", () => {
    const staat = staatMet({ e4: "g pion", d5: "p pion", e5: "p pion", f5: "g pion" });
    expect(pseudo(staat, "e4")).toEqual(["d5"]);
  });

  test("en passant is een zet voor de pion naast de dubbele stap", () => {
    const staat = staatMet(
      { e5: "g pion", d5: "p pion" },
      { enPassantDoel: vak("d6") }
    );
    expect(pseudo(staat, "e5")).toEqual(["d6", "e6"]);
  });
});

describe("isAangevallen", () => {
  const aangevallen = (staat, plek, door) => {
    const { rij, kolom } = vak(plek);
    return isAangevallen(staat.bord, rij, kolom, door);
  };

  test("pion valt alleen diagonaal vooruit aan", () => {
    const staat = staatMet({ e4: "g pion" });
    expect(aangevallen(staat, "d5", KLEUR_GEEL)).toBe(true);
    expect(aangevallen(staat, "f5", KLEUR_GEEL)).toBe(true);
    expect(aangevallen(staat, "e5", KLEUR_GEEL)).toBe(false);
    expect(aangevallen(staat, "d3", KLEUR_GEEL)).toBe(false);
  });

  test("toren, paard en koning", () => {
    const staat = staatMet({ a1: "p toren", c3: "p paard", h8: "p koning" });
    expect(aangevallen(staat, "a8", KLEUR_PAARS)).toBe(true);
    expect(aangevallen(staat, "e4", KLEUR_PAARS)).toBe(true);
    expect(aangevallen(staat, "g7", KLEUR_PAARS)).toBe(true);
    expect(aangevallen(staat, "b2", KLEUR_PAARS)).toBe(false);
  });

  test("een stuk ertussen blokkeert de aanval", () => {
    const staat = staatMet({ a1: "p toren", a4: "g pion" });
    expect(aangevallen(staat, "a8", KLEUR_PAARS)).toBe(false);
    expect(aangevallen(staat, "a4", KLEUR_PAARS)).toBe(true);
  });
});

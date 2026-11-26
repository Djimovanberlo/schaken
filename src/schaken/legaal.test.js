import { KLEUR_GEEL, KLEUR_PAARS } from "./constanten";
import { doeZet, koningInSchaak, zoekZetten } from "./regels";
import { naam, staatMet, vak, zettenVan } from "./testhulp";

const legaal = (staat, plek) => zettenVan(zoekZetten, staat, plek);
const speel = (staat, van, naar) => doeZet(staat, vak(van), vak(naar));
const opVak = (staat, plek) => staat.bord[vak(plek).rij][vak(plek).kolom];
const ROKADE_GEEL = { [KLEUR_GEEL]: { kort: true, lang: true }, [KLEUR_PAARS]: { kort: false, lang: false } };
const ROKADE_PAARS = { [KLEUR_GEEL]: { kort: false, lang: false }, [KLEUR_PAARS]: { kort: true, lang: true } };

describe("zoekZetten", () => {
  test("koningInSchaak ziet schaak", () => {
    const staat = staatMet({ e1: "g koning", e8: "p toren" });
    expect(koningInSchaak(staat.bord, KLEUR_GEEL)).toBe(true);
    expect(koningInSchaak(staat.bord, KLEUR_PAARS)).toBe(false);
  });

  test("gepind stuk mag alleen langs de pin-lijn", () => {
    const staat = staatMet({ e1: "g koning", e2: "g toren", e8: "p toren" });
    expect(legaal(staat, "e2")).toEqual(["e3", "e4", "e5", "e6", "e7", "e8"]);
    const loper = staatMet({ e1: "g koning", e2: "g loper", e8: "p toren" });
    expect(legaal(loper, "e2")).toEqual([]);
  });

  test("koning mag niet naar een aangevallen vak", () => {
    const staat = staatMet({ e1: "g koning", a2: "p toren" });
    expect(legaal(staat, "e1")).toEqual(["d1", "f1"]);
  });

  test("kort en lang rokeren voor geel", () => {
    const staat = staatMet({ e1: "g koning", a1: "g toren", h1: "g toren" }, { rokade: ROKADE_GEEL });
    expect(legaal(staat, "e1")).toEqual(expect.arrayContaining(["c1", "g1"]));
    const kort = speel(staat, "e1", "g1");
    expect(opVak(kort, "g1").soort).toBe("koning");
    expect(opVak(kort, "f1").soort).toBe("toren");
    expect(opVak(kort, "h1")).toBeNull();
    const lang = speel(staat, "e1", "c1");
    expect(opVak(lang, "d1").soort).toBe("toren");
    expect(opVak(lang, "a1")).toBeNull();
  });

  test("rokeren voor paars", () => {
    const staat = staatMet(
      { e8: "p koning", a8: "p toren", h8: "p toren" },
      { rokade: ROKADE_PAARS, aanDeBeurt: KLEUR_PAARS }
    );
    expect(legaal(staat, "e8")).toEqual(expect.arrayContaining(["c8", "g8"]));
  });

  test("rokade niet door een aangevallen vak, bij schaak, zonder recht of met stuk ertussen", () => {
    const basis = { e1: "g koning", a1: "g toren", h1: "g toren" };
    const doorAanval = staatMet({ ...basis, f8: "p toren" }, { rokade: ROKADE_GEEL });
    expect(legaal(doorAanval, "e1")).not.toContain("g1");
    expect(legaal(doorAanval, "e1")).toContain("c1");

    const bijSchaak = staatMet({ ...basis, e8: "p toren" }, { rokade: ROKADE_GEEL });
    expect(legaal(bijSchaak, "e1")).not.toContain("g1");
    expect(legaal(bijSchaak, "e1")).not.toContain("c1");

    const zonderRecht = staatMet(basis);
    expect(legaal(zonderRecht, "e1")).not.toContain("g1");

    const stukErtussen = staatMet({ ...basis, b1: "g paard" }, { rokade: ROKADE_GEEL });
    expect(legaal(stukErtussen, "e1")).not.toContain("c1");
    expect(legaal(stukErtussen, "e1")).toContain("g1");
  });

  test("en passant die de eigen koning blootlegt is niet toegestaan", () => {
    const staat = staatMet(
      { a5: "g koning", e5: "g pion", d5: "p pion", h5: "p toren" },
      { enPassantDoel: vak("d6") }
    );
    expect(legaal(staat, "e5")).toEqual(["e6"]);
  });
});

describe("doeZet", () => {
  test("e2-e4 zet enPassantDoel, de volgende zet wist het, beurt wisselt", () => {
    const staat = staatMet({ e2: "g pion", e7: "p pion", a1: "g koning", a8: "p koning" });
    const na = speel(staat, "e2", "e4");
    expect(naam(na.enPassantDoel)).toBe("e3");
    expect(na.aanDeBeurt).toBe(KLEUR_PAARS);
    expect(speel({ ...na }, "a8", "a7").enPassantDoel).toBeNull();
  });

  test("en passant verwijdert de juiste pion en telt als geslagen", () => {
    const staat = staatMet(
      { e5: "g pion", d5: "p pion", a1: "g koning", a8: "p koning" },
      { enPassantDoel: vak("d6") }
    );
    const na = speel(staat, "e5", "d6");
    expect(opVak(na, "d5")).toBeNull();
    expect(opVak(na, "d6").kleur).toBe(KLEUR_GEEL);
    expect(na.geslagen[KLEUR_PAARS]).toEqual(["pion"]);
  });

  test("pion op de laatste rij wordt dame, ook als hij slaat", () => {
    const staat = staatMet({ b7: "g pion", a8: "p toren", a1: "g koning", h1: "p koning" });
    expect(opVak(speel(staat, "b7", "b8"), "b8").soort).toBe("dame");
    const slaand = speel(staat, "b7", "a8");
    expect(opVak(slaand, "a8").soort).toBe("dame");
    expect(slaand.geslagen[KLEUR_PAARS]).toEqual(["toren"]);
  });

  test("rokaderechten vervallen bij koningszet, torenzet en geslagen toren", () => {
    const start = staatMet(
      { e1: "g koning", a1: "g toren", h1: "g toren", h8: "p toren", e8: "p koning" },
      { rokade: { [KLEUR_GEEL]: { kort: true, lang: true }, [KLEUR_PAARS]: { kort: true, lang: true } } }
    );
    expect(speel(start, "e1", "e2").rokade[KLEUR_GEEL]).toEqual({ kort: false, lang: false });
    expect(speel(start, "a1", "a2").rokade[KLEUR_GEEL]).toEqual({ kort: true, lang: false });
    const geslagen = speel(start, "h1", "h8");
    expect(geslagen.rokade[KLEUR_PAARS]).toEqual({ kort: false, lang: true });
    expect(geslagen.rokade[KLEUR_GEEL].kort).toBe(false);
  });

  test("muteert de oude staat niet", () => {
    const staat = staatMet({ e2: "g pion", a1: "g koning", a8: "p koning" });
    speel(staat, "e2", "e4");
    expect(opVak(staat, "e2").soort).toBe("pion");
    expect(opVak(staat, "e4")).toBeNull();
    expect(staat.aanDeBeurt).toBe(KLEUR_GEEL);
  });
});

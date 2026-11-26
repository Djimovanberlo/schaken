import { KLEUR_PAARS } from "./constanten";
import { doeZet, maakStartStaat, spelStatus } from "./regels";
import { staatMet, vak } from "./testhulp";

const speel = (staat, van, naar) => doeZet(staat, vak(van), vak(naar));

describe("spelStatus", () => {
  test("startstaat is bezig", () => {
    expect(spelStatus(maakStartStaat())).toBe("bezig");
  });

  test("fool's mate is schaakmat voor geel", () => {
    let staat = maakStartStaat();
    [["f2", "f3"], ["e7", "e5"], ["g2", "g4"], ["d8", "h4"]].forEach(([van, naar]) => {
      staat = speel(staat, van, naar);
    });
    expect(spelStatus(staat)).toBe("schaakmat");
  });

  test("schaak met uitweg is schaak", () => {
    const staat = staatMet({ e1: "g koning", e8: "p toren", a8: "p koning" });
    expect(spelStatus(staat)).toBe("schaak");
  });

  test("geen zetten zonder schaak is pat", () => {
    const staat = staatMet({ a1: "g koning", c2: "p koning", b3: "p dame" });
    expect(spelStatus(staat)).toBe("pat");
  });

  test("paars aan zet kan ook mat staan", () => {
    const staat = staatMet(
      { a8: "p koning", a1: "g toren", b1: "g toren", h1: "g koning" },
      { aanDeBeurt: KLEUR_PAARS }
    );
    expect(spelStatus(staat)).toBe("schaakmat");
  });
});

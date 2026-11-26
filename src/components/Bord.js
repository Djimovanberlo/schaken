import "./Bord.css";
import Vakje from "./Vakje";

const KOLOM_LETTERS = "abcdefgh";

const vakNaam = (rij, kolom) => `${KOLOM_LETTERS[kolom]}${8 - rij}`;
const isZelfde = (a, rij, kolom) => a?.rij === rij && a?.kolom === kolom;

export default function Bord({ bord, doelen, selectie, schaakVak, onKlik }) {
  return (
    <div className="bord" role="group" aria-label="Schaakbord">
      {bord.map((rij, rijIndex) =>
        rij.map((stuk, kolomIndex) => (
          <Vakje
            key={vakNaam(rijIndex, kolomIndex)}
            naam={vakNaam(rijIndex, kolomIndex)}
            isZwart={(rijIndex + kolomIndex) % 2 === 1}
            stuk={stuk}
            isDoel={doelen.some((d) => isZelfde(d, rijIndex, kolomIndex))}
            isGeselecteerd={isZelfde(selectie, rijIndex, kolomIndex)}
            isSchaak={isZelfde(schaakVak, rijIndex, kolomIndex)}
            onKlik={() => onKlik(rijIndex, kolomIndex)}
          />
        ))
      )}
    </div>
  );
}

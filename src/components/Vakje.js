import "./Vakje.css";
import {
  KLEUR_ADJECTIEVEN,
  KLEUR_WIT,
  KLEUR_ZWART,
  SYMBOLEN,
} from "../schaken/constanten";

export default function Vakje({
  naam,
  isZwart,
  stuk,
  isDoel,
  isGeselecteerd,
  isSchaak,
  onKlik,
}) {
  const omschrijving = stuk
    ? `${KLEUR_ADJECTIEVEN[stuk.kleur]} ${stuk.soort}`
    : "leeg";

  return (
    <button
      type="button"
      className={`vakje${isSchaak ? " vakje--schaak" : ""}`}
      style={{ backgroundColor: isDoel ? "blue" : isZwart ? KLEUR_ZWART : KLEUR_WIT }}
      aria-label={`${naam} ${omschrijving}${isDoel ? ", mogelijke zet" : ""}`}
      aria-pressed={isGeselecteerd}
      data-schaak={isSchaak}
      onClick={onKlik}
    >
      {stuk && (
        <span className="vakje__stuk" style={{ color: stuk.kleur }} aria-hidden="true">
          {SYMBOLEN[stuk.soort]}
        </span>
      )}
    </button>
  );
}

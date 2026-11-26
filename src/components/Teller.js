import "./Teller.css";
import { KLEUR_ADJECTIEVEN, SYMBOLEN } from "../schaken/constanten";

export default function Teller({ kleur, stukken }) {
  return (
    <div
      className="teller"
      role="group"
      aria-label={`Geslagen ${KLEUR_ADJECTIEVEN[kleur]} stukken`}
    >
      Geslagen stukken:
      <div className="teller__vak" style={{ backgroundColor: kleur }}>
        <p>{stukken.length}</p>
      </div>
      {stukken.map((soort, index) => (
        <span key={index} className="teller__stuk" role="img" aria-label={soort}>
          {SYMBOLEN[soort]}
        </span>
      ))}
    </div>
  );
}

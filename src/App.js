import "./App.css";
import { useState } from "react";
import Bord from "./components/Bord";
import Teller from "./components/Teller";
import { KLEUR_GEEL, KLEUR_NAMEN, KLEUR_PAARS } from "./schaken/constanten";
import {
  andereSpeler,
  doeZet,
  maakStartStaat,
  spelStatus,
  vindKoning,
  zoekZetten,
} from "./schaken/regels";

function maakStatusTekst(status, aanDeBeurt) {
  const speler = KLEUR_NAMEN[aanDeBeurt];
  if (status === "schaakmat") {
    return `Schaakmat, ${KLEUR_NAMEN[andereSpeler(aanDeBeurt)]} wint`;
  }
  if (status === "pat") {
    return "Pat, remise";
  }
  return `${status === "schaak" ? "Schaak! " : ""}Aan de beurt: ${speler}`;
}

function App() {
  const [staat, setStaat] = useState(maakStartStaat);
  const [selectie, setSelectie] = useState(null);

  const status = spelStatus(staat);
  const isAfgelopen = status === "schaakmat" || status === "pat";
  const heeftSchaak = status === "schaak" || status === "schaakmat";
  const schaakVak = heeftSchaak ? vindKoning(staat.bord, staat.aanDeBeurt) : null;

  const doelen = selectie ? zoekZetten(staat, selectie.rij, selectie.kolom) : [];

  const klikOpEenVak = (rij, kolom) => {
    if (isAfgelopen) {
      return;
    }

    if (doelen.some((d) => d.rij === rij && d.kolom === kolom)) {
      setStaat(doeZet(staat, selectie, { rij, kolom }));
      setSelectie(null);
    } else if (staat.bord[rij][kolom]?.kleur === staat.aanDeBeurt) {
      setSelectie({ rij, kolom });
    } else {
      setSelectie(null);
    }
  };

  return (
    <div className="App">
      <h1>Schaken</h1>
      <p role="status">{maakStatusTekst(status, staat.aanDeBeurt)}</p>
      <div className="spel">
        <Bord
          bord={staat.bord}
          doelen={doelen}
          selectie={selectie}
          schaakVak={schaakVak}
          onKlik={klikOpEenVak}
        />
        <div className="tellers">
          <Teller kleur={KLEUR_GEEL} stukken={staat.geslagen[KLEUR_GEEL]} />
          <Teller kleur={KLEUR_PAARS} stukken={staat.geslagen[KLEUR_PAARS]} />
        </div>
      </div>
    </div>
  );
}

export default App;

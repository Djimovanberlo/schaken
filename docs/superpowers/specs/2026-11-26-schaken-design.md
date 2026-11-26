# Schaken in React: ontwerp

## Doel
Een volledig schaakspel (twee spelers op één scherm) in `aki-schaken`, in dezelfde stijl en afmetingen als het dammen-spel in `aki/aki/src/App3.js`. De code mag schoner zijn dan die van dammen.

## Goals
- Volledige regels: schaak, schaakmat, pat, rokade, en passant, promotie.
- Zetten die de eigen koning in schaak laten staan zijn niet toegestaan.
- Zelfde look als dammen.

## Non-goals
Computertegenstander, klok, zet terugnemen, nieuw spel starten, zetnotatie, bord draaien.

## Vaste waarden (uit dammen)
- Vakje 50x50px; zwart `#000000`, wit `#ffffff`; vakje linksonder is zwart (`(rij + kolom) % 2 === 1`).
- Geel `#fff5c4` (onderaan, begint), paars `#C547FF` (bovenaan).
- Bordrand 10px solid `LightSalmon`; mogelijke zetten blauw; teal voor speciaal (hier: koning in schaak).
- Rechts twee tellers voor geslagen stukken (50px, teal rand 5px).
- Nederlandse namen: `bord`, `rij`, `kolom`, `stuk`, `kleur`.

## Aanpak (gekozen)
Spelregels als pure functies in een eigen bestand, los van React; `Bord`- en `Vakje`-componenten met CSS-bestanden; één `useState` in `App` voor spelstatus. Geen nieuwe dependencies. Alternatief (alles in één `App.js` zoals dammen) is afgevallen: slecht testbaar bij zoveel regels.

## Keuzes
- Stukken als Unicode-symbolen (♔♕♖♗♘♙) in geel/paars. Mijn keuze.
- Promotie automatisch naar dame. Mijn keuze (eenvoudig).
- Geslagen stukken tonen als symbolen bij de tellers. Mijn keuze.
- Spelregels getest met TDD (Jest, al aanwezig).

## Overgelaten aan de bouwer
Bestandsnamen, exacte datavorm van de spelstatus (rokaderechten, en-passant-doel).

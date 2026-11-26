import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const vakje = (naam) => screen.getByRole("button", { name: new RegExp(`^${naam} `) });
const klik = (...namen) => namen.forEach((naam) => userEvent.click(vakje(naam)));

beforeEach(() => render(<App />));

test("begint met geel aan de beurt", () => {
  expect(screen.getByRole("status")).toHaveTextContent("Aan de beurt: geel");
  expect(vakje("e2")).toHaveAccessibleName("e2 gele pion");
  expect(vakje("e7")).toHaveAccessibleName("e7 paarse pion");
});

test("selecteren toont mogelijke zetten, zetten wisselt de beurt", () => {
  klik("e2");
  expect(vakje("e2")).toHaveAttribute("aria-pressed", "true");
  expect(vakje("e3")).toHaveAccessibleName("e3 leeg, mogelijke zet");
  expect(vakje("e4")).toHaveAccessibleName("e4 leeg, mogelijke zet");
  expect(vakje("e5")).toHaveAccessibleName("e5 leeg");

  klik("e4");
  expect(vakje("e4")).toHaveAccessibleName("e4 gele pion");
  expect(vakje("e2")).toHaveAccessibleName("e2 leeg");
  expect(screen.getByRole("status")).toHaveTextContent("Aan de beurt: paars");
});

test("een stuk van de tegenstander selecteren doet niets", () => {
  klik("e7");
  expect(vakje("e7")).toHaveAttribute("aria-pressed", "false");
  expect(vakje("e6")).toHaveAccessibleName("e6 leeg");
});

test("klikken op een ander eigen stuk wisselt de selectie, op een leeg vak deselecteert", () => {
  klik("e2", "d2");
  expect(vakje("e2")).toHaveAttribute("aria-pressed", "false");
  expect(vakje("d2")).toHaveAttribute("aria-pressed", "true");
  klik("a5");
  expect(vakje("d2")).toHaveAttribute("aria-pressed", "false");
});

test("een geslagen stuk verschijnt in de teller", () => {
  klik("e2", "e4", "d7", "d5", "e4", "d5");
  const teller = screen.getByRole("group", { name: "Geslagen paarse stukken" });
  expect(within(teller).getByText("1")).toBeInTheDocument();
  expect(within(teller).getByRole("img", { name: "pion" })).toBeInTheDocument();
});

test("schaakmat: status verschijnt en daarna doet klikken niets", () => {
  klik("f2", "f3", "e7", "e5", "g2", "g4", "d8", "h4");
  expect(screen.getByRole("status")).toHaveTextContent("Schaakmat, paars wint");
  expect(vakje("e1")).toHaveAccessibleName("e1 gele koning");
  klik("a2");
  expect(vakje("a2")).toHaveAttribute("aria-pressed", "false");
});

test("schaak wordt gemeld", () => {
  klik("e2", "e4", "f7", "f6", "d1", "h5");
  expect(screen.getByRole("status")).toHaveTextContent("Schaak! Aan de beurt: paars");
  expect(vakje("e8")).toHaveAttribute("data-schaak", "true");
});

import { describe, expect, it } from "vitest";
import { uebergangsanteil, uebergangsgewinn } from "./gewinnermittlungswechsel.ts";

describe("Übergangsgewinn nach R 4.6 EStR (#418)", () => {
  const korrekturen = [
    { bezeichnung: "Warenbestand", betrag: 100_001 },
    { bezeichnung: "Erhaltene Anzahlung", betrag: -10_000 },
  ];
  it("verrechnet Zu- und Abrechnungen getrennt vom Eröffnungskapital", () => {
    expect(uebergangsgewinn(korrekturen)).toBe(90_001);
    expect(uebergangsgewinn([])).toBe(0);
  });
  it.each([1, 2, 3] as const)("verteilt über %i Jahre ohne einen Cent zu verlieren", (jahre) => {
    const anteile = Array.from({ length: 5 }, (_, i) => uebergangsanteil(korrekturen, 2027, 2026 + i, jahre));
    expect(anteile.reduce((s, v) => s + v, 0)).toBe(90_001);
    expect(anteile[0]).toBe(0);
    expect(anteile[4]).toBe(0);
    expect(anteile.filter((a) => a > 0)).toHaveLength(jahre);
  });
  it("weist den Restcent im letzten Verteilungsjahr aus", () => {
    expect([2027, 2028, 2029].map((jahr) => uebergangsanteil(korrekturen, 2027, jahr, 3))).toEqual([30_000, 30_000, 30_001]);
  });
  it("berücksichtigt einen Übergangsverlust vollständig im Wechseljahr", () => {
    const verlust = [{ bezeichnung: "Verbindlichkeit", betrag: -100_001 }];
    expect(uebergangsanteil(verlust, 2027, 2027, 1)).toBe(-100_001);
    expect(() => uebergangsanteil(verlust, 2027, 2027, 3)).toThrow(/positiver Übergangsgewinn/);
  });
});

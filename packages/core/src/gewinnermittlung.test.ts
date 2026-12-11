import { describe, expect, it } from "vitest";
import { bilanziert, nutztHandelsplan } from "./gewinnermittlung.ts";
import { isKapitalgesellschaft, privatZulaessig, type Rechtsform } from "./rechtsform.ts";

describe("Gewinnermittlung vor der Freischaltung für Einzelunternehmen (#418)", () => {
  it.each<[Rechtsform, boolean, boolean]>([
    ["einzelunternehmen", false, true],
    ["ek", false, true],
    ["gbr", false, true],
    ["gmbh", true, false],
    ["ug", true, false],
  ])("%s: Bilanz %s, Privatkonten %s", (rechtsform, bilanz, privat) => {
    expect(bilanziert(rechtsform)).toBe(bilanz);
    expect(nutztHandelsplan(rechtsform)).toBe(bilanz);
    expect(isKapitalgesellschaft(rechtsform)).toBe(bilanz);
    expect(privatZulaessig(rechtsform)).toBe(privat);
  });
});

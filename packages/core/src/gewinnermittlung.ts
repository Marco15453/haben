import { isKapitalgesellschaft, type Rechtsform } from "./rechtsform.ts";

/**
 * Gewinnermittlung und Rechtsform sind unterschiedliche Fragen (#418). Derzeit führen nur GmbH und UG eine Bilanz.
 * Privatkonten, Körperschaftsteuer und Ausschüttungen richten sich weiterhin nach der Rechtsform.
 */
export function bilanziert(rechtsform: Rechtsform): boolean {
  return isKapitalgesellschaft(rechtsform);
}

/** Die gebuchte AfA folgt bisher bei GmbH/UG dem Handelsplan; Sonder-AfA und IAB werden steuerlich übergeleitet. */
export function nutztHandelsplan(rechtsform: Rechtsform): boolean {
  return isKapitalgesellschaft(rechtsform);
}

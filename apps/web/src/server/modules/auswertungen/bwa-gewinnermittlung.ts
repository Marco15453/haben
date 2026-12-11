import {
  gewinnermittlungImZeitraum,
  kumuliert,
  vergleichszeitraum,
  vorjahreszeitraum,
  type Gewinnermittlungsbeginn,
  type Vergleich,
  type Zeitraum,
} from "@haben/core";
import { UserError } from "../../errors.ts";

/** Alle Spalten eines BWA-Berichts müssen mit demselben Verfahren rechnen (#418). */
export function bwaGewinnermittlung(firma: Gewinnermittlungsbeginn, zeitraum: Zeitraum, vergleich: Vergleich) {
  const art = gewinnermittlungImZeitraum(firma, zeitraum.von, zeitraum.bis);
  if (!art) throw new UserError("Der Zeitraum enthält einen Wechsel der Gewinnermittlung. Bitte die EÜR- und Bilanzjahre getrennt auswerten.");
  const kum = kumuliert(zeitraum);
  let vgl = vergleichszeitraum(zeitraum, vergleich);
  let vergleichHinweis: string | null = null;
  if (vgl && gewinnermittlungImZeitraum(firma, vgl.von, vgl.bis) !== art) {
    vgl = null;
    vergleichHinweis = "Der Vergleich entfällt, weil im Vergleichszeitraum eine andere Gewinnermittlung gilt. EÜR- und Bilanzjahre sind einzeln auswertbar.";
  }
  const vglKum = vgl && vergleich === "vorjahr" ? kumuliert(vorjahreszeitraum(zeitraum)) : null;
  return { kapitalgesellschaft: art === "bilanz", kum, vgl, vglKum, vergleichHinweis };
}

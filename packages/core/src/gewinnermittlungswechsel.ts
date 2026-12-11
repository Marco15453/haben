import type { Cents } from "./money.ts";

export interface Uebergangskorrektur {
  bezeichnung: string;
  betrag: Cents;
  /** Bisherige EÜR-Behandlung und Grund der Zu- bzw. Abrechnung. */
  begruendung: string;
}

/** Anlage zu R 4.6 EStR: Korrekturen sind außerbilanziell, kein Bestandteil des Eröffnungskapitals. */
export function uebergangsgewinn(korrekturen: readonly Pick<Uebergangskorrektur, "betrag">[]): Cents {
  return korrekturen.reduce((summe, position) => summe + position.betrag, 0);
}

/**
 * R 4.6 Abs. 1 Satz 2 EStR: Nur ein positiver Übergangsgewinn ist auf Antrag auf zwei oder drei Jahre verteilbar.
 * Die bestätigte Grundlage prüft der Aufrufer. Ganze Cent, Rest im letzten Jahr; zusammen genau der festgeschriebene Gewinn.
 * https://amtliche-handbuecher.bundesfinanzministerium.de/esth/2025/A-Einkommensteuergesetz/II-Einkommen-2-24b/3-Gewinn-4-7i/Paragraf-4/r-4-6.html
 */
export function uebergangsanteil(korrekturen: readonly Pick<Uebergangskorrektur, "betrag">[], wechseljahr: number, jahr: number, jahre: 1 | 2 | 3): Cents {
  const gewinn = uebergangsgewinn(korrekturen);
  if (jahre > 1 && gewinn <= 0) throw new RangeError("Nur ein positiver Übergangsgewinn ist verteilbar.");
  const index = jahr - wechseljahr;
  if (index < 0 || index >= jahre) return 0;
  const anteil = Math.trunc(gewinn / jahre);
  return index === jahre - 1 ? gewinn - anteil * (jahre - 1) : anteil;
}

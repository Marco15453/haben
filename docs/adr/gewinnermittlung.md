---
title: "Entscheidung: Gewinnermittlung und Rechtsform trennen"
description: "Vorbereitung der Bilanzierung für Einzelunternehmen: Bilanz, Anlagenplan und gesellschaftsrechtliche Regeln getrennt entscheiden."
---

# Entscheidung: Gewinnermittlung und Rechtsform trennen

**Status:** erster vorbereitender Teil, ohne neue Gewinnermittlungsart für bestehende Rechtsformen.
**Bezug:** [#418](https://github.com/Speicherstadt/haben/issues/418), [Freigabe der Aufteilung](https://github.com/Speicherstadt/haben/issues/418#issuecomment-7580198296).

## Getrennte Fragen

| Frage | Zentrale Funktion | Verbraucher |
| --- | --- | --- |
| Wird der Gewinn mit Bilanz statt EÜR ermittelt? | `bilanziert` | Abschluss, E-Bilanz, Bestandsvortrag, Eröffnung, EÜR-Sperren, Anzahlungsverfahren und Navigation |
| Folgt die gebuchte AfA dem Handelsplan mit gesonderter steuerlicher Überleitung? | `nutztHandelsplan` | Anlagen, IAB, Sonder-AfA und AfA-Auswertungen |
| Ist die Firma eine GmbH oder UG? | `isKapitalgesellschaft` | Körperschaftsteuer, Ausschüttungen, Hinterlegung, Gesellschafterverrechnung und Privatkontenverbot |

Die ersten beiden Funktionen stehen in `packages/core/src/gewinnermittlung.ts`. Derzeit liefern beide nur für GmbH und UG `true`; Einzelunternehmen, e.K. und GbR behalten die EÜR. Die Trennung schaltet keine Bilanzierung frei und legt noch keine Einstellung oder Migration an.

Ein gemeinsamer Wahrheitswert darf keine unterschiedlichen Regeln mehr bündeln: Die Jahreserklärung entscheidet über EÜR und Körperschaftsteuer getrennt, der Abgabevermerk über E-Bilanz und Hinterlegung, der DATEV-Abschluss über Bilanzbericht und Gesellschaftsteuern. Navigation und Schnellsuche trennen Jahresabschluss und Ausschüttungen. Bei manuellen Buchungen bleibt das Privatkontenverbot eine Rechtsformregel; EÜR-Kontenzuordnung und Eröffnungsfähigkeit hängen an der Gewinnermittlung.

Anlagen brauchen eine eigene Frage: Eine Bilanz allein sagt noch nicht, ob Haben den Handels- oder Steuerplan bucht. Der Wechsel der Gewinnermittlung darf deshalb weder Sonder-AfA noch IAB oder private Fahrzeugnutzung durch einen pauschalen Rechtsformersatz verändern.

## Grenzen der weiteren Teile

Die Rechtsform bleibt beim Wechsel erhalten. Gewinnermittlung je Jahr, Inhaberkapital, Übergangseröffnung und Einzelunternehmer-Taxonomie folgen getrennt. Körperschaftsteuer, Ausschüttungen und Hinterlegung werden nicht durch die Bilanzfreischaltung zugelassen.

Für die Übergangseröffnung gilt der abgestimmte Ablauf: Erst das letzte EÜR-Jahr abschließen (EÜR vermerkt oder Jahr gesperrt), dann den Eröffnungsentwurf festschreiben. Die vorhandene Jahressperre schützt die früheren Buchungstage; es gibt keine zusätzliche Tagessperre. Solange das Vorjahr offen ist, bleibt der Entwurf neu erzeugbar.

Offene Anzahlungen brauchen vor der Freischaltung einen Übergangstest je Richtung. Ihr Bestand steht im Eröffnungsentwurf, die bereits in der EÜR erfasste Einnahme oder Ausgabe im Übergangsgewinn. Bestehende Rechnungsketten behalten ihr gespeichertes Verfahren. Die genaue Aufstellung der Zu- und Abrechnungen wird vor diesem Teil an der amtlichen Anlage zu R 4.6 EStR geprüft und im Issue abgestimmt.

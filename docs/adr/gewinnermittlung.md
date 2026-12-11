---
title: "Entscheidung: Gewinnermittlung und Rechtsform trennen"
description: "Vorbereitung der Bilanzierung für Einzelunternehmen: Bilanz, Anlagenplan und gesellschaftsrechtliche Regeln getrennt entscheiden."
---

# Entscheidung: Gewinnermittlung und Rechtsform trennen

**Status:** lokale Umsetzung in getrennten Teilen; der Einstieg ist noch nicht über die Oberfläche freigeschaltet.
**Bezug:** [#418](https://github.com/Speicherstadt/haben/issues/418), [Freigabe der Aufteilung](https://github.com/Speicherstadt/haben/issues/418#issuecomment-7580198296).

## Getrennte Fragen

| Frage | Zentrale Funktion | Verbraucher |
| --- | --- | --- |
| Wird der Gewinn mit Bilanz statt EÜR ermittelt? | `gewinnermittlungImJahr` | Abschluss, E-Bilanz, Bestandsvortrag, Eröffnung, EÜR-Sperren, Anzahlungsverfahren und Navigation |
| Folgt die gebuchte AfA dem Handelsplan mit gesonderter steuerlicher Überleitung? | `nutztHandelsplan` | Anlagen, IAB, Sonder-AfA und AfA-Auswertungen |
| Ist die Firma eine GmbH oder UG? | `isKapitalgesellschaft` | Körperschaftsteuer, Ausschüttungen, Hinterlegung, Gesellschafterverrechnung und Privatkontenverbot |

Die ersten beiden Funktionen stehen in `packages/core/src/gewinnermittlung.ts`. Ohne festgeschriebenen Einstieg behalten Einzelunternehmen und e.K. die EÜR. GmbH und UG bilanzieren weiterhin, die GbR bleibt unverändert. Die Firmendaten speichern Beginn und Ausgangslage gemeinsam; eine unvollständige Einstellung lässt die Datenbank nicht zu.

Beim Wechsel von der EÜR gilt die Bilanz ab dem 1. Januar des gewählten Jahres. Frühere Jahre bleiben EÜR. Beim direkten Einstieg einer bereits bilanzierenden Firma bezeichnet dieses Jahr dagegen den Beginn der Bücher in Haben; externe Vorjahre werden dadurch nicht zu EÜR-Jahren. Der direkte Einstieg darf vorhandene EÜR-Buchungen nicht umdeuten und erzeugt keinen Übergangsgewinn.

Buchungen werden nach ihrem Buchungstag eingeordnet, Anzahlungen nach dem ursprünglichen Rechnungsdatum. Gespeicherte Verfahren alter Rechnungsketten bleiben erhalten. Die BWA lehnt Zeiträume über einen Methodenwechsel ab und lässt einen Vergleich mit einem anders ermittelten Vorjahr samt Erklärung weg.

Bestandsvorträge beginnen bei der geprüften Eröffnung in Haben. Ältere EÜR-Salden werden nicht zusätzlich vorgetragen. Ergebnis, Entnahmen und Einlagen laufen beim Einzelunternehmen ins variable Inhaberkapital (DATEV 2026: SKR03 0881, SKR04 2011); GmbH und UG behalten ihren bisherigen Ergebnisvortrag.

Ein gemeinsamer Wahrheitswert darf keine unterschiedlichen Regeln mehr bündeln: Die Jahreserklärung entscheidet über EÜR und Körperschaftsteuer getrennt, der Abgabevermerk über E-Bilanz und Hinterlegung, der DATEV-Abschluss über Bilanzbericht und Gesellschaftsteuern. Navigation und Schnellsuche trennen Jahresabschluss und Ausschüttungen. Bei manuellen Buchungen bleibt das Privatkontenverbot eine Rechtsformregel; EÜR-Kontenzuordnung und Eröffnungsfähigkeit hängen an der Gewinnermittlung.

Anlagen brauchen eine eigene Frage: Eine Bilanz allein sagt noch nicht, ob Haben den Handels- oder Steuerplan bucht. Der Wechsel der Gewinnermittlung darf deshalb weder Sonder-AfA noch IAB oder private Fahrzeugnutzung durch einen pauschalen Rechtsformersatz verändern.

## Grenzen der weiteren Teile

Die Rechtsform bleibt beim Wechsel erhalten. Jahresmodell und Inhaberkapital werden vor Übergangseröffnung und Einzelunternehmer-Taxonomie umgesetzt. Körperschaftsteuer, Ausschüttungen und Hinterlegung werden nicht durch die Bilanzfreischaltung zugelassen.

Für die Übergangseröffnung gilt der abgestimmte Ablauf: Erst das letzte EÜR-Jahr abschließen (EÜR vermerkt oder Jahr gesperrt), dann den Eröffnungsentwurf festschreiben. Die vorhandene Jahressperre schützt die früheren Buchungstage; es gibt keine zusätzliche Tagessperre. Solange das Vorjahr offen ist, bleibt der Entwurf neu erzeugbar.

Offene Anzahlungen brauchen vor der Freischaltung einen Übergangstest je Richtung. Ihr Bestand steht im Eröffnungsentwurf, die bereits in der EÜR erfasste Einnahme oder Ausgabe im Übergangsgewinn. Bestehende Rechnungsketten behalten ihr gespeichertes Verfahren. Die genaue Aufstellung der Zu- und Abrechnungen wird vor diesem Teil an der amtlichen Anlage zu R 4.6 EStR geprüft und im Issue abgestimmt.

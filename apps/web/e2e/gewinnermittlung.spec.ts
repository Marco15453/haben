import { test, expect } from "@playwright/test";
import { einrichten, axeVerstoesse } from "./einrichtung.ts";
import { currentYear } from "./daten.ts";
import { databaseUrlFuer } from "./durchlaeufe.ts";
import { testClient } from "../src/server/test-db-client.ts";

/** Eigene Datenbank und Server: Entwurf, Vorjahressperre, geprüfter Wechsel und unveränderliche Anzeige (#418). */
test("Bilanzbeginn prüfen und festschreiben, frühere EÜR erhalten", async ({ page }) => {
  await einrichten(page);
  await page.goto("/einstellungen?bereich=firma");
  await page.getByRole("link", { name: "Bilanzbeginn vorbereiten" }).click();
  await page.getByLabel("Bisherige Gewinnermittlung").selectOption("direkt");
  await page.getByRole("button", { name: "Eröffnungsentwurf erzeugen" }).click();
  await expect(page.getByRole("heading", { name: "Eröffnungsbestände prüfen" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Übergangsgewinn prüfen" })).toHaveCount(0);
  await page.getByRole("button", { name: "Entwurf neu erzeugen" }).click();
  await page.getByLabel("Bisherige Gewinnermittlung").selectOption("wechsel");
  await page.getByRole("button", { name: "Eröffnungsentwurf erzeugen" }).click();
  await expect(page.getByText(/Das letzte EÜR-Jahr.*noch offen/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Eröffnung prüfen und festschreiben" })).toBeDisabled();
  const sql = testClient(databaseUrlFuer("gewinnermittlung"), { max: 1 });
  try {
    await sql`insert into year_closings(year) values(${currentYear() - 1})`;
    await page.getByRole("button", { name: "Entwurf neu erzeugen" }).click();
    await page.getByRole("button", { name: "Eröffnungsentwurf erzeugen" }).click();
    await page.getByRole("button", { name: "Bestand ergänzen", exact: true }).click();
    await page.getByLabel("Konto 1", { exact: true }).fill("1200");
    await page.getByLabel("Saldo 1 in €").fill("1.000,00");
    await page.getByRole("button", { name: "Übergangsposition ergänzen", exact: true }).click();
    await page.getByLabel("Übergangsposition 1", { exact: true }).fill("Geprüfte Übergangsposition");
    await page.getByLabel("Korrektur 1 in €").fill("100,01");
    await page.getByLabel("Steuerliche Begründung 1").fill("Bisherige EÜR-Behandlung anhand der Unterlagen steuerlich geprüft.");
    expect(await axeVerstoesse(page)).toEqual([]);
    await page.getByRole("button", { name: "Eröffnung prüfen und festschreiben" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("100,01", { exact: false })).toBeVisible();
    await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "Bilanzbeginn festschreiben", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Bilanzbeginn am 1. Januar ${currentYear()}` })).toBeVisible();
    expect(await sql`select bilanz_ab_jahr,bilanz_einstieg from company`).toEqual([{ bilanz_ab_jahr: currentYear(), bilanz_einstieg: "wechsel" }]);
    expect(await sql`select corrections from accounting_transitions`).toEqual([
      {
        corrections: [
          { bezeichnung: "Geprüfte Übergangsposition", betrag: 10001, begruendung: "Bisherige EÜR-Behandlung anhand der Unterlagen steuerlich geprüft." },
        ],
      },
    ]);
    await page.reload();
    await expect(page.getByRole("button", { name: "Eröffnungsentwurf erzeugen" })).toHaveCount(0);
    await page.goto(`/abschluss/${currentYear()}`);
    await expect(page.getByText("Entwurf für die Steuerberatung: Bilanz und GuV des Einzelunternehmens", { exact: false })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ausschüttung buchen" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Hinterlegung/ })).toHaveCount(0);
    await page.goto(`/auswertungen/bwa?jahr=${currentYear()}`);
    await expect(page.getByText(/Der Vergleich entfällt, weil/)).toBeVisible();
    expect(await axeVerstoesse(page)).toEqual([]);
  } finally {
    await sql.end();
  }
});

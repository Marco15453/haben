import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setupTestDb, testDatabaseUrl } from "../../test-db.ts";

describe.skipIf(!testDatabaseUrl)("BWA am Wechsel der Gewinnermittlung (#418)", () => {
  let sql: postgres.Sql;
  let bwa: typeof import("./bwa.ts");
  beforeAll(async () => {
    sql = await setupTestDb();
    await sql.begin(async (tx) => {
      await tx`select set_config('haben.actor', 'test:Gewinnermittlung', true)`;
      await tx`insert into company (id, name, rechtsform, bilanz_ab_jahr, bilanz_einstieg) values (1, 'Musterbetrieb', 'einzelunternehmen', 2027, 'wechsel')
        on conflict (id) do update set rechtsform='einzelunternehmen', bilanz_ab_jahr=2027, bilanz_einstieg='wechsel'`;
    });
    bwa = await import("./bwa.ts");
  }, 60_000);
  afterAll(async () => {
    await sql?.end();
  });

  it("verwendet das angeforderte Jahr und unterdrückt den nicht vergleichbaren Vorjahreszeitraum", async () => {
    const vorher = await bwa.bwaBericht({ von: "2026-01-01", bis: "2026-12-31" }, "vorjahr");
    expect(vorher.kapitalgesellschaft).toBe(false);
    expect(vorher.vergleich).toEqual({ von: "2025-01-01", bis: "2025-12-31" });
    const nachher = await bwa.bwaBericht({ von: "2027-01-01", bis: "2027-12-31" }, "vorjahr");
    expect(nachher.kapitalgesellschaft).toBe(true);
    expect(nachher.vergleich).toBeNull();
    expect(nachher.vergleichKumuliert).toBeNull();
    expect(nachher.kennzahlen.vergleich).toBeNull();
    expect(nachher.zeilen.every((z) => z.vergleich === null)).toBe(true);
    expect(nachher).toHaveProperty("vergleichHinweis", expect.stringContaining("Gewinnermittlung"));
  });

  it("lehnt einen freien Zeitraum über dem Methodenwechsel ab", async () => {
    await expect(bwa.bwaBericht({ von: "2026-12-01", bis: "2027-01-31" }, "keiner")).rejects.toThrow(/Gewinnermittlung/);
  });

  it("erhält den Vergleich beim Einstieg eines bereits bilanzierenden Betriebs", async () => {
    await sql`update company set bilanz_einstieg='direkt'`;
    const bericht = await bwa.bwaBericht({ von: "2027-01-01", bis: "2027-12-31" }, "vorjahr");
    expect(bericht.kapitalgesellschaft).toBe(true);
    expect(bericht.vergleich).toEqual({ von: "2026-01-01", bis: "2026-12-31" });
    expect(bericht.vergleichHinweis).toBeNull();
  });
});

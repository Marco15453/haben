import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setupTestDb, testDatabaseUrl } from "../test-db.ts";

describe.skipIf(!testDatabaseUrl)("Gewinnermittlung: Datengrenzen (#418)", () => {
  let sql: postgres.Sql;
  beforeAll(async () => {
    sql = await setupTestDb();
    await sql`insert into company (id, rechtsform) values (1, 'einzelunternehmen') on conflict (id) do update set rechtsform='einzelunternehmen'`;
  }, 60_000);
  afterAll(async () => {
    await sql?.end();
  });

  it("lässt vorhandene Firmendaten ohne Methodenwechsel unverändert", async () => {
    expect(await sql`select bilanz_ab_jahr, bilanz_einstieg from company where id=1`).toEqual([{ bilanz_ab_jahr: null, bilanz_einstieg: null }]);
  });

  it.each([
    [2027, null, "einzelunternehmen"],
    [null, "wechsel", "einzelunternehmen"],
    [2027, "unbekannt", "einzelunternehmen"],
    [1999, "wechsel", "einzelunternehmen"],
    [2101, "direkt", "einzelunternehmen"],
    [2027, "direkt", "gbr"],
    [2027, "wechsel", "gmbh"],
  ])("weist unvollständige oder unzulässige Einstellung %s/%s/%s ab", async (jahr, einstieg, rechtsform) => {
    await expect(sql`update company set bilanz_ab_jahr=${jahr}, bilanz_einstieg=${einstieg}, rechtsform=${rechtsform} where id=1`).rejects.toThrow(
      /company_bilanz_ab_jahr/,
    );
  });

  it.each(["wechsel", "direkt"])("nimmt die vollständige Einstellung für %s an", async (einstieg) => {
    await sql`update company set bilanz_ab_jahr=2027, bilanz_einstieg=${einstieg}, rechtsform='einzelunternehmen' where id=1`;
    expect(await sql`select bilanz_einstieg from company where id=1`).toEqual([{ bilanz_einstieg: einstieg }]);
  });
});

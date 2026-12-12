import { db, schema } from "../../db/index.ts";
import { loadCompany } from "../stammdaten/index.ts";

/** Der einmal geprüfte Einstieg bleibt mit Beständen und Übergangskorrekturen nachlesbar. */
export async function bilanzBeginnStand() {
  const [company, eintraege] = await Promise.all([loadCompany(), db.select().from(schema.accountingTransitions).limit(1)]);
  return { company, beginn: eintraege[0] ?? null };
}

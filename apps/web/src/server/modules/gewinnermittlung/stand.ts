import { sql } from "drizzle-orm";
import type { Db, Tx } from "../../db/index.ts";

/** Der Entwurf gilt nur für den geprüften Buchungs-, Nebenbuch- und Einstellungsstand. */
export async function buchungsstand(q: Db | Tx): Promise<string> {
  const tabellen = [
    "journal_entries",
    "bank_transactions",
    "bank_imports",
    "bank_opening_balances",
    "bank_accounts",
    "assets",
    "asset_depreciations",
    "company",
    "cash_entries",
    "invoices",
    "invoice_lines",
    "documents",
    "document_amounts",
    "allocations",
    "invoice_settlements",
    "document_settlements",
    "write_offs",
    "annual_submissions",
    "year_closings",
  ];
  const teile = tabellen.map((t) => sql`select ${t} || ':' || to_jsonb(t)::text as zeile from ${sql.identifier(t)} t`);
  const rows = await q.execute<{ digest: string }>(
    sql`select encode(sha256(convert_to(coalesce(string_agg(zeile, '' order by zeile), ''), 'UTF8')), 'hex') as digest from (${sql.join(teile, sql` union all `)}) stand`,
  );
  return rows[0]!.digest;
}

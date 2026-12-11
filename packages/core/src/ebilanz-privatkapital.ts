import { INHABERKAPITAL } from "./inhaberkapital.ts";
import { isPrivateAccount } from "./manual.ts";
import type { Kontenrahmen } from "./posting.ts";

/** Privatkapital statt gezeichnetem Kapital einer Kapitalgesellschaft, gemäß legalFormEU der HGB-Taxonomie. */
export function einzelkapitalPosition(kontenrahmen: Kontenrahmen, account: string): string | null {
  const kapital = "bs.eqLiab.equity.subscribed.privateAccountSP.";
  if (account === INHABERKAPITAL[kontenrahmen] || account === (kontenrahmen === "SKR03" ? "0871" : "2001")) return `${kapital}beginYear`;
  if (!isPrivateAccount(kontenrahmen, account)) return null;
  const einlage = kontenrahmen === "SKR03" ? Number(account) >= 1890 : Number(account) >= 2180;
  return `${kapital}${einlage ? "incomeUseDeposits" : "incomeUseWithdrawals"}`;
}

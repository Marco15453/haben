import { ebilanzPosition, type Cents, type EbilanzZuordnung, type Kontenrahmen } from "@haben/core";

/** Direkte Kapitalbewegungen des Jahres sind Einlagen/Entnahmen, keine Änderung des Anfangskapitals. */
export function einzelKapitalZuordnung(
  kontenrahmen: Kontenrahmen,
  rows: readonly { account: string; vortrag: Cents; sollJahr: Cents; habenJahr: Cents }[],
  bisher: readonly EbilanzZuordnung[],
): EbilanzZuordnung[] {
  const anfang = "bs.eqLiab.equity.subscribed.privateAccountSP.beginYear";
  const kapital = rows.filter((r) => ebilanzPosition(kontenrahmen, r.account, 1, true) === anfang);
  return [
    ...bisher.filter((r) => r.position !== anfang),
    ...kapital
      .flatMap((r) => [
        { account: r.account, position: anfang, saldo: r.vortrag },
        { account: r.account, position: "bs.eqLiab.equity.subscribed.privateAccountSP.incomeUseDeposits", saldo: -r.habenJahr },
        { account: r.account, position: "bs.eqLiab.equity.subscribed.privateAccountSP.incomeUseWithdrawals", saldo: r.sollJahr },
      ])
      .filter((r) => r.saldo !== 0),
  ];
}

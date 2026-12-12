import { formatDecimal, formatEuro, parseEuro, uebergangsgewinn } from "@haben/core";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { useAction } from "../lib/use-action.ts";
import { type getBilanzEntwurf, setBilanzbeginn } from "../server/functions/gewinnermittlung.ts";
import { BilanzBestaende, BilanzKorrekturen, type BilanzSaldo, type BilanzKorrektur } from "./BilanzbeginnZeilen.tsx";
import { ConfirmDialog } from "./ConfirmDialog.tsx";
import { NoticeBanner } from "./NoticeBanner.tsx";

type Entwurf = Awaited<ReturnType<typeof getBilanzEntwurf>>;
function betrag(text: string): number {
  const wert = parseEuro(text);
  if (wert === null || Math.abs(wert) > 100_000_000_00) throw new Error("Bitte jeden Betrag in Euro mit höchstens zwei Nachkommastellen eintragen.");
  return wert;
}

export function BilanzbeginnEntwurf({ entwurf, onReset }: { entwurf: Entwurf; onReset: () => void }) {
  const router = useRouter();
  const save = useServerFn(setBilanzbeginn);
  const action = useAction();
  const [balances, setBalances] = useState<BilanzSaldo[]>(entwurf.balances.map((r) => ({ ...r, saldo: formatDecimal(r.saldo) })));
  const [corrections, setCorrections] = useState<BilanzKorrektur[]>(entwurf.corrections.map((r) => ({ ...r, betrag: formatDecimal(r.betrag) })));
  const [checked, setChecked] = useState<ReturnType<typeof eingabe> | null>(null);
  function eingabe() {
    return {
      year: entwurf.year,
      kind: entwurf.kind,
      stand: entwurf.stand,
      bestaetigt: true as const,
      balances: balances.map((r) => ({ account: r.account, saldo: betrag(r.saldo) })),
      corrections: corrections.map((r) => ({ ...r, betrag: betrag(r.betrag) })),
    };
  }
  function pruefen(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void action.run(async () => {
      setChecked(eingabe());
    });
  }
  async function festschreiben() {
    if (!checked) return;
    if (await action.run(() => save({ data: checked }))) await router.invalidate();
  }
  return (
    <>
      <form className="stack" aria-label="Eröffnungsbilanz prüfen" onSubmit={pruefen}>
        <div className="card stack">
          <h2>Entwurf zum 1. Januar {entwurf.year}</h2>
          <p>Die Eingaben werden erst mit der ausdrücklichen Festschreibung gespeichert. Ändert sich der Buchungsstand, muss der Entwurf neu erzeugt werden.</p>
          <ul>
            {entwurf.hinweise.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          {entwurf.hindernisse.length > 0 && (
            <div className="banner banner-info" role="status">
              <ul>
                {entwurf.hindernisse.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <button type="button" className="btn" onClick={onReset}>
              Entwurf neu erzeugen
            </button>
          </div>
        </div>
        <BilanzBestaende rows={balances} onChange={setBalances} />
        {entwurf.kind === "wechsel" && <BilanzKorrekturen rows={corrections} onChange={setCorrections} />}
        {entwurf.kind === "wechsel" && (
          <p className="muted">
            Haben weist den Übergangsgewinn vollständig im Wechseljahr aus. Eine Verteilung auf zwei oder drei Jahre beantragst du selbst in Mein ELSTER; Haben
            verteilt nichts.
          </p>
        )}
        <NoticeBanner notice={action.notice} />
        <div>
          <button type="submit" className="btn btn-primary" disabled={action.busy || entwurf.hindernisse.length > 0}>
            Eröffnung prüfen und festschreiben
          </button>
        </div>
      </form>
      <ConfirmDialog
        open={checked !== null}
        title={`Bilanzbeginn ${entwurf.year} festschreiben?`}
        confirmLabel="Bilanzbeginn festschreiben"
        danger
        onConfirm={() => void festschreiben()}
        onClose={() => setChecked(null)}
        acknowledge="Ich habe alle Bestände und steuerlichen Übergangskorrekturen geprüft."
        facts={
          checked
            ? [
                { label: "Beginn", value: `1. Januar ${entwurf.year}` },
                { label: "Inhaberkapital", value: formatEuro(checked.balances.reduce((s, r) => s + r.saldo, 0)) },
                ...(entwurf.kind === "wechsel"
                  ? [{ label: "Übergangsgewinn im Wechseljahr", value: formatEuro(uebergangsgewinn(checked.corrections)), strong: true }]
                  : []),
              ]
            : []
        }
      >
        <p>
          Haben speichert die Eröffnung und den Beginn der Bilanzierung unveränderlich. Ein isoliertes Storno oder ein Rückwechsel zur EÜR ist nicht möglich.
        </p>
        {entwurf.kind === "wechsel" && <p>Das abgeschlossene EÜR-Vorjahr bleibt gesperrt. Frühere Jahre bleiben EÜR.</p>}
      </ConfirmDialog>
    </>
  );
}

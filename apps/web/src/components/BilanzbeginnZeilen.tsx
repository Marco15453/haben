import { Field } from "./Field.tsx";
export type BilanzSaldo = { account: string; saldo: string; name?: string };
export type BilanzKorrektur = { bezeichnung: string; betrag: string; begruendung: string };

export function BilanzBestaende({ rows, onChange }: { rows: BilanzSaldo[]; onChange: (rows: BilanzSaldo[]) => void }) {
  return (
    <section className="card stack" aria-labelledby="bilanz-bestaende">
      <h2 id="bilanz-bestaende">Eröffnungsbestände prüfen</h2>
      <p>
        Vermögen positiv, Schulden negativ eintragen. Inhaberkapital berechnet Haben aus der Summe. Inventur, Abgrenzungen und Rückstellungen ergänzen;
        Steuerkonten getrennt von den offenen Bruttobeträgen prüfen.
      </p>
      {rows.map((r, index) => (
        <div className="stack" key={index}>
          <div className="form-row cols-2">
            <Field label={`Konto ${index + 1}`} hint={r.name ?? "Vierstellige Sachkontonummer aus deinem Kontenrahmen"}>
              {(control) => (
                <input
                  {...control}
                  required
                  pattern="[0-9]{4}"
                  inputMode="numeric"
                  value={r.account}
                  onChange={(e) => onChange(rows.map((v, i) => (i === index ? { ...v, account: e.target.value, name: undefined } : v)))}
                />
              )}
            </Field>
            <Field label={`Saldo ${index + 1} in €`}>
              {(control) => (
                <input
                  {...control}
                  required
                  inputMode="decimal"
                  value={r.saldo}
                  onChange={(e) => onChange(rows.map((v, i) => (i === index ? { ...v, saldo: e.target.value } : v)))}
                />
              )}
            </Field>
          </div>
          <div>
            <button type="button" className="btn btn-ghost btn-danger" onClick={() => onChange(rows.filter((_, i) => i !== index))}>
              Bestand {index + 1} entfernen
            </button>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className="btn btn-dashed" disabled={rows.length >= 500} onClick={() => onChange([...rows, { account: "", saldo: "" }])}>
          Bestand ergänzen
        </button>
      </div>
    </section>
  );
}

export function BilanzKorrekturen({ rows, onChange }: { rows: BilanzKorrektur[]; onChange: (rows: BilanzKorrektur[]) => void }) {
  return (
    <section className="card stack" aria-labelledby="bilanz-korrekturen">
      <h2 id="bilanz-korrekturen">Übergangsgewinn prüfen</h2>
      <p>
        Jeden Vorgang steuerlich genau einmal berücksichtigen: Hinzurechnungen positiv, Abrechnungen negativ. Begründe jeweils, was schon in der EÜR erfasst
        wurde. Die Vorschläge sind noch keine geprüfte Übergangsrechnung.
      </p>
      {rows.map((r, index) => (
        <div className="stack" key={index}>
          <div className="form-row cols-2">
            <Field label={`Übergangsposition ${index + 1}`}>
              {(control) => (
                <input
                  {...control}
                  required
                  minLength={3}
                  maxLength={300}
                  value={r.bezeichnung}
                  onChange={(e) => onChange(rows.map((v, i) => (i === index ? { ...v, bezeichnung: e.target.value } : v)))}
                />
              )}
            </Field>
            <Field label={`Korrektur ${index + 1} in €`}>
              {(control) => (
                <input
                  {...control}
                  required
                  inputMode="decimal"
                  value={r.betrag}
                  onChange={(e) => onChange(rows.map((v, i) => (i === index ? { ...v, betrag: e.target.value } : v)))}
                />
              )}
            </Field>
          </div>
          <Field label={`Steuerliche Begründung ${index + 1}`}>
            {(control) => (
              <textarea
                {...control}
                required
                minLength={10}
                maxLength={2000}
                value={r.begruendung}
                onChange={(e) => onChange(rows.map((v, i) => (i === index ? { ...v, begruendung: e.target.value } : v)))}
              />
            )}
          </Field>
          <div>
            <button type="button" className="btn btn-ghost btn-danger" onClick={() => onChange(rows.filter((_, i) => i !== index))}>
              Übergangsposition {index + 1} entfernen
            </button>
          </div>
        </div>
      ))}
      <div>
        <button
          type="button"
          className="btn btn-dashed"
          disabled={rows.length >= 100}
          onClick={() => onChange([...rows, { bezeichnung: "", betrag: "", begruendung: "" }])}
        >
          Übergangsposition ergänzen
        </button>
      </div>
    </section>
  );
}

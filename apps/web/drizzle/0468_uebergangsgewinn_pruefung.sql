-- Der Übergangsgewinn wird vollständig im Wechseljahr ausgewiesen; keine Verteilung in Haben.
CREATE OR REPLACE FUNCTION haben_require_transition_complete() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM haben_lock_audit_chain();
  IF NOT EXISTS (SELECT 1 FROM company WHERE id=1 AND rechtsform IN ('einzelunternehmen','ek')
    AND bilanz_ab_jahr=NEW.year AND bilanz_einstieg=NEW.kind) THEN
    RAISE EXCEPTION 'Der geprüfte Bilanzstart muss zusammen mit der Gewinnermittlung festgeschrieben werden.' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.kind='wechsel' AND NOT EXISTS (SELECT 1 FROM year_closings WHERE year=NEW.year-1) THEN
    RAISE EXCEPTION 'Das letzte EÜR-Jahr ist noch offen.' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.opening_entry_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM journal_entries WHERE id=NEW.opening_entry_id AND source_type='eroeffnung'
      AND source_id=NEW.id AND date=make_date(NEW.year,1,1) AND locked_at IS NOT NULL AND reverses_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Der Bilanzstart braucht seine festgeschriebene Eröffnung.' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.opening_entry_id IS NULL AND NEW.balances <> '[]'::jsonb THEN
    RAISE EXCEPTION 'Eröffnungsbestände brauchen eine festgeschriebene Buchung.' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END;
$$;

-- Trigger lesen ausschließlich den öffentlichen Datenbestand; temporäre gleichnamige Tabellen dürfen ihn nicht ersetzen.
ALTER FUNCTION haben_check_transition_company() SET search_path = public, pg_temp;
--> statement-breakpoint
ALTER FUNCTION haben_check_transition_reversal() SET search_path = public, pg_temp;
--> statement-breakpoint
ALTER FUNCTION haben_require_company_transition() SET search_path = public, pg_temp;
--> statement-breakpoint
ALTER FUNCTION haben_require_transition_complete() SET search_path = public, pg_temp;

CREATE TABLE "accounting_transitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"year" smallint NOT NULL,
	"kind" text NOT NULL,
	"opening_entry_id" uuid,
	"balances" jsonb NOT NULL,
	"corrections" jsonb NOT NULL,
	"distribution_years" smallint NOT NULL,
	"distribution_basis" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounting_transitions_year" CHECK ("accounting_transitions"."year" between 2000 and 2100),
	CONSTRAINT "accounting_transitions_kind" CHECK ("accounting_transitions"."kind" in ('wechsel','direkt')),
	CONSTRAINT "accounting_transitions_arrays" CHECK (jsonb_typeof("accounting_transitions"."balances") = 'array' and jsonb_typeof("accounting_transitions"."corrections") = 'array'),
	CONSTRAINT "accounting_transitions_direct" CHECK ("accounting_transitions"."kind" <> 'direkt' or ("accounting_transitions"."corrections" = '[]'::jsonb and "accounting_transitions"."distribution_years" = 1)),
	CONSTRAINT "accounting_transitions_verteilung" CHECK ("accounting_transitions"."distribution_years" between 1 and 3 and ("accounting_transitions"."distribution_years" = 1 or length(trim("accounting_transitions"."distribution_basis")) >= 10 and "accounting_transitions"."distribution_basis" is not null))
);
--> statement-breakpoint
ALTER TABLE "accounting_transitions" ADD CONSTRAINT "accounting_transitions_opening_entry_id_journal_entries_id_fk" FOREIGN KEY ("opening_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "accounting_transitions_einmal" ON "accounting_transitions" USING btree ((true));
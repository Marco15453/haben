ALTER TABLE "accounting_transitions" DROP CONSTRAINT "accounting_transitions_verteilung";--> statement-breakpoint
ALTER TABLE "accounting_transitions" DROP CONSTRAINT "accounting_transitions_direct";--> statement-breakpoint
ALTER TABLE "accounting_transitions" DROP COLUMN "distribution_years";--> statement-breakpoint
ALTER TABLE "accounting_transitions" DROP COLUMN "distribution_basis";--> statement-breakpoint
ALTER TABLE "accounting_transitions" ADD CONSTRAINT "accounting_transitions_direct" CHECK ("accounting_transitions"."kind" <> 'direkt' or "accounting_transitions"."corrections" = '[]'::jsonb);
import { uebergangsgewinn } from "@haben/core";
import { z } from "zod";
import { UserError } from "../../errors.ts";

export class GewinnermittlungError extends UserError {}
const cent = z.number().int().min(-100_000_000_00).max(100_000_000_00);
export const bilanzBeginnSchema = z.object({ year: z.number().int().min(2000).max(2100), kind: z.enum(["wechsel", "direkt"]) });
export const bilanzFestschreibenSchema = bilanzBeginnSchema
  .extend({
    stand: z.string().regex(/^[a-f0-9]{64}$/),
    balances: z.array(z.object({ account: z.string().regex(/^\d{4}$/), saldo: cent })).max(500),
    corrections: z.array(z.object({ bezeichnung: z.string().trim().min(3).max(300), betrag: cent, begruendung: z.string().trim().min(10).max(2000) })).max(100),
    distributionYears: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
    distributionBasis: z.string().trim().max(2000).optional(),
    verteilungBestaetigt: z.boolean().default(false),
    bestaetigt: z.literal(true, "Eröffnungsbilanz und Übergangsrechnung müssen geprüft sein."),
  })
  .superRefine((data, ctx) => {
    const problem = (message: string) => ctx.addIssue({ code: "custom", message });
    if (data.kind === "direkt" && (data.corrections.length || data.distributionYears !== 1))
      problem("Beim direkten Bilanzstart gibt es keinen EÜR-Übergangsgewinn.");
    if (data.distributionYears > 1) {
      if (uebergangsgewinn(data.corrections) <= 0) problem("Nur ein positiver Übergangsgewinn ist verteilbar.");
      if (!data.verteilungBestaetigt || (data.distributionBasis?.length ?? 0) < 10)
        problem("Die steuerliche Grundlage der beantragten Verteilung muss bestätigt und dokumentiert sein.");
    }
  });

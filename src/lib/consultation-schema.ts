import { z } from "zod";

export const consultationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  contact: z
    .string()
    .trim()
    .min(5, "Please enter a valid phone number or email.")
    .max(120, "Contact info is too long."),
  spaceType: z.enum(["home", "office", "retail", "project"]),
  notes: z
    .string()
    .trim()
    .min(10, "Please describe your requirements (at least 10 characters).")
    .max(1500, "Description is too long."),
  website: z.string().max(0).optional(),
});

export type ConsultationInput = z.infer<typeof consultationSchema>;

export interface ConsultationResult {
  ok: true;
  referenceId: string;
  receivedAt: string;
}

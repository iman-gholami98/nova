import { z } from "zod";

export const referenceLookupSchema = z.object({
  referenceId: z
    .string()
    .trim()
    .regex(/^NB-[A-Z0-9]{8}$/i, "Reference ID must match NB-XXXXXXXX format."),
  contact: z
    .string()
    .trim()
    .min(5, "Please enter the phone number or email used in your request.")
    .max(120),
});

export type ReferenceLookupInput = z.infer<typeof referenceLookupSchema>;

export interface ReferenceLookupResult {
  referenceId: string;
  status: "received" | "in_review";
  checkedAt: string;
  messageFa: string;
  messageEn: string;
}

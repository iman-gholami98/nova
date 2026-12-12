import { createServerFn } from "@tanstack/react-start";
import { consultationSchema, type ConsultationResult } from "../lib/consultation-schema";

export const submitConsultation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => consultationSchema.parse(input))
  .handler(async ({ data }): Promise<ConsultationResult> => {
    if (data.website && data.website.length > 0) {
      throw new Error("Invalid submission.");
    }

    const referenceId = `NB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const receivedAt = new Date().toISOString();

    const webhookUrl =
      typeof process !== "undefined" ? process.env["CONSULTATION_WEBHOOK_URL"] : undefined;

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referenceId,
            receivedAt,
            name: data.name,
            contact: data.contact,
            spaceType: data.spaceType,
            notes: data.notes,
          }),
          signal: AbortSignal.timeout(5000),
        });
      } catch (err) {
        console.error("Consultation webhook delivery failed:", err);
      }
    }

    return {
      ok: true,
      referenceId,
      receivedAt,
    };
  });

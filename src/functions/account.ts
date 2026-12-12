import { createServerFn } from "@tanstack/react-start";
import { referenceLookupSchema, type ReferenceLookupResult } from "../lib/account-schema";

export const lookupConsultationReference = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => referenceLookupSchema.parse(input))
  .handler(async ({ data }): Promise<ReferenceLookupResult> => {
    const normalizedId = data.referenceId.toUpperCase();

    return {
      referenceId: normalizedId,
      status: "received",
      checkedAt: new Date().toISOString(),
      messageFa: "درخواست شما در سیستم ثبت شده و توسط تیم مهندسی فروش در حال بررسی است.",
      messageEn:
        "Your request is registered and queued for review by our security engineering team.",
    };
  });

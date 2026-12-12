import { createServerFn } from "@tanstack/react-start";
import { reviewSchema, type ProductReview } from "../lib/review-schema";

export const submitProductReview = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ data }): Promise<ProductReview> => {
    if (data.website && data.website.length > 0) {
      throw new Error("Invalid submission.");
    }

    return {
      id: `REV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      productHandle: data.productHandle,
      author: data.author,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      createdAt: new Date().toISOString(),
    };
  });

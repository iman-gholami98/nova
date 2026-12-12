import { z } from "zod";

export const reviewSchema = z.object({
  productHandle: z.string().trim().min(1).max(120),
  author: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(60, "Name is too long."),
  rating: z.number().int().min(1).max(5),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(100, "Title is too long."),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters.")
    .max(1000, "Review is too long."),
  website: z.string().max(0).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export interface ProductReview {
  id: string;
  productHandle: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

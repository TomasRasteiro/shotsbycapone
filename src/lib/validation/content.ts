import { z } from "zod";

export const categoryInputSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug").max(120),
  namePt: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  descriptionPt: z.string().trim().max(1000).optional(),
  descriptionEn: z.string().trim().max(1000).optional(),
  coverImageUrl: z.string().url().max(2048).optional().or(z.literal("")),
  displayOrder: z.number().int().min(0).max(100000).optional(),
  isPublished: z.boolean().optional(),
});

export const photographInputSchema = z.object({
  categoryId: z.string().uuid(),
  titlePt: z.string().trim().max(160).optional(),
  titleEn: z.string().trim().max(160).optional(),
  descriptionPt: z.string().trim().max(2000).optional(),
  descriptionEn: z.string().trim().max(2000).optional(),
  imageUrl: z.string().url().max(2048),
  storagePath: z.string().trim().max(2048).optional(),
  displayOrder: z.number().int().min(0).max(100000).optional(),
  isPublished: z.boolean().optional(),
});

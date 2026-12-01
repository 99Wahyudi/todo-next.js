import { z } from "zod"

export const cardTitleSchema = z
  .string()
  .trim()
  .min(1, "Card title is required")
  .max(200, "Card title must be 200 characters or fewer")

export const cardDescriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description must be 5000 characters or fewer")

export const createCardSchema = z.object({
  listId: z.string().min(1),
  title: cardTitleSchema,
})

export const updateCardSchema = z.object({
  cardId: z.string().min(1),
  title: cardTitleSchema,
  description: cardDescriptionSchema.optional(),
})

export const deleteCardSchema = z.object({
  cardId: z.string().min(1),
})

export const moveCardSchema = z.object({
  cardId: z.string().min(1),
  targetListId: z.string().min(1),
  targetIndex: z.number().int().min(0),
})

import { z } from "zod"

export const listTitleSchema = z
  .string()
  .trim()
  .min(1, "List title is required")
  .max(100, "List title must be 100 characters or fewer")

export const createListSchema = z.object({
  boardId: z.string().min(1),
  title: listTitleSchema,
})

export const renameListSchema = z.object({
  listId: z.string().min(1),
  title: listTitleSchema,
})

export const deleteListSchema = z.object({
  listId: z.string().min(1),
})

export const reorderListSchema = z.object({
  boardId: z.string().min(1),
  listId: z.string().min(1),
  targetIndex: z.number().int().min(0),
})

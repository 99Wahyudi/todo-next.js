import { z } from "zod"

export const boardNameSchema = z
  .string()
  .trim()
  .min(1, "Board name is required")
  .max(100, "Board name must be 100 characters or fewer")

export const workspaceSlugSchema = z
  .string()
  .trim()
  .min(1, "Workspace is required")
  .max(80, "Workspace slug is too long")

export const workspaceSlugOnlySchema = z.object({
  workspaceSlug: workspaceSlugSchema,
})

export const createBoardSchema = z.object({
  workspaceSlug: workspaceSlugSchema,
  name: boardNameSchema,
})

export const renameBoardSchema = z.object({
  boardId: z.string().min(1),
  name: boardNameSchema,
})

export const deleteBoardSchema = z.object({
  boardId: z.string().min(1),
})

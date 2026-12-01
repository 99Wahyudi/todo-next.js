import { z } from "zod"

export const registerNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(100, "Name must be 100 characters or fewer")

export const registerEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email())

export const registerPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer")

export const registerSchema = z
  .object({
    name: registerNameSchema,
    email: registerEmailSchema,
    password: registerPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

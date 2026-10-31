import { z } from "zod"

/**
 * Schema tạo user — bám `POST /auth/users` (`api-auth.md:614-674`):
 * `{username, password, fullName, roles: string[]}`.
 * Backend chưa enforce policy mật khẩu nên FE tạm min 8.
 */

export const userCreateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "fullName")
    .max(255, "fullName"),
  username: z
    .string()
    .trim()
    .min(3, "username")
    .max(100, "username")
    .regex(/^[a-zA-Z0-9._-]+$/, "usernameFormat"),
  password: z
    .string()
    .min(8, "password")
    .max(100, "password"),
  role: z
    .string()
    .min(1, "role"),
})

export type UserCreateFormValues = z.infer<typeof userCreateSchema>
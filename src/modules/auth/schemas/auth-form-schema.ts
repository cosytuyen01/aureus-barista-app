import * as z from "zod"

export const loginSchema = z.object({
  Username: z.string().min(1, "Vui lòng nhập tên đăng nhập!"),
  Password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự."),
  RememberUsername: z.boolean(),
})
export type LoginSchema = z.infer<typeof loginSchema>

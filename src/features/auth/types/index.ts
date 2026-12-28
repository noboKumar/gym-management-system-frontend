import { z } from "zod";
import type { UserRole } from "@/types/auth";

export const USER_ROLES: UserRole[] = ["USER", "MEMBER", "TRAINER", "ADMIN"];

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean(),
  role: z.enum(["USER", "MEMBER", "TRAINER", "ADMIN"]),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

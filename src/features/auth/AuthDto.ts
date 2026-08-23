import z from "zod";
import { user_role } from "../../../generated/prisma";

const passwordComplexity = z
  .string()
  .trim()
  .min(8, { message: "Password should be at least 8 characters" })
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).*$/, {
    message:
      "Password must contain at least one uppercase, one lowercase, one number, and one special character",
  });

export const RegisterSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),

  email: z
    .email({ error: "A valid email address is required" })
    .trim()
    .toLowerCase(),

  password: passwordComplexity,

  role: z.enum(user_role).optional(),
});

export type RegisterSchemaType = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z
    .email({ error: "A valid email address is required" })
    .trim()
    .toLowerCase(),

  password: z.string().min(1, { message: "Password is required" }),
});

export type LoginSchemaType = z.infer<typeof LoginSchema>;

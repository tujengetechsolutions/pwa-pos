import z from "zod";

export const LoginSchema = z.object({
  email: z
    .email({ error: "A valid email address is required" })
    .trim()
    .min(1, "Email is required"),

  password: z
    .string()
    .trim()
    .min(8, { message: "Password should be at least 8 characters" })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).*$/, {
      message:
        "Password must contain at least one uppercase, one lowercase, one number, and one special character",
    }),
});

export type LoginSchemaType = z.infer<typeof LoginSchema>;

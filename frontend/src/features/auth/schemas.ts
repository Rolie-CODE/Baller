import { z } from "zod";

// Mirrors UserCreate / UserLogin in backend/schemas.py
export const signupSchema = z.object({
  role: z.enum(["PLAYER", "COACH"]),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be 50 characters or fewer"),
  email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email address")),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type SignupValues = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  username_or_email: z.string().trim().min(1, "Enter your username or email"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginValues = z.infer<typeof loginSchema>;

/** 0-4, a rough guide shown under the password field. */
export function passwordStrength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length < 6) score = 0;
  return { score, label: ["Too short", "Weak", "OK", "Strong", "Very strong"][score] };
}

import { hash, compare } from "bcryptjs";

export async function HashPawword(password: string): Promise<string> {
  return await hash(password, 12);
}

export async function ComparePassword(
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  return await compare(plainPassword, hashedPassword);
}

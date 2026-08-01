import { passwords, users } from "../../../generated/prisma";

export interface IAuthInterface {
  getUserByEmail({
    email,
  }: {
    email: string;
  }): Promise<(users & { passwords: passwords[] }) | null>;
}

import { user_role } from "../../generated/prisma";

export interface ISeedUser {
  email: string;
  password: string;
  username?: string;
  role: user_role;
}

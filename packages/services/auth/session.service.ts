import type { User } from "@repo/database";

import { userService } from "../user";

export interface SessionIdentity {
  userId: string;
}

export async function getAuthenticatedUser(identity: SessionIdentity): Promise<User> {
  const user = await userService.findById(identity.userId);

  if (!user) {
    throw new Error("Authenticated user does not exist");
  }

  return user;
}

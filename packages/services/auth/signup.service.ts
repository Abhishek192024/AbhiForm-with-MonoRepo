import { hash } from "bcryptjs";

import { signupSchema, type SignupInput } from "@repo/validators/signup";

import { userService } from "../user";
import { AuthServiceError } from "./errors";

const PASSWORD_HASH_ROUNDS = 12;

export async function signup(input: SignupInput) {
  const parsed = signupSchema.parse(input);
  const existingUser = await userService.findByEmail(parsed.email);

  if (existingUser) {
    throw new AuthServiceError("An account with this email already exists.", "DUPLICATE_EMAIL");
  }

  const hashedPassword = await hash(parsed.password, PASSWORD_HASH_ROUNDS);

  return userService.createCredentialsUser({
    name: parsed.name,
    email: parsed.email,
    password: hashedPassword,
  });
}

import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { getToken } from "next-auth/jwt";

import { userService } from "@repo/services/user";
import { validateServerEnv } from "@repo/validators/env";

const env = validateServerEnv(process.env);

type ContextOptions = Partial<CreateExpressContextOptions>;

export async function createContext(opts: ContextOptions = {}) {
  const token = opts.req
    ? await getToken({
        req: {
          headers: {
            cookie: opts.req.headers.cookie ?? "",
          },
        },
        secret: env.AUTH_SECRET,
      })
    : null;

  const userId = typeof token?.id === "string" ? token.id : null;
  const user = userId ? await userService.findById(userId) : null;

  return {
    dbUser: user,
    session: user
      ? {
          user,
        }
      : null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

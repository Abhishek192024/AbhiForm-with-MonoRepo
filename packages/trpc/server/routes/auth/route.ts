import { z, zodUndefinedModel } from "../../schema";
import { AuthServiceError, signup } from "@repo/services/auth";
import { signupSchema } from "@repo/validators/signup";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, publicProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";

const TAGS = ["Authentication"];
const getPath = generatePath("/authentication");

export const authRouter = router({
  providers: publicProcedure
    .meta({ openapi: { method: "GET", path: getPath("/supported-providers"), tags: TAGS } })
    .input(zodUndefinedModel)
    .output(
      z.array(
        z.object({
          provider: z.enum(["google", "credentials"]),
          displayName: z.string(),
        }),
      ),
    )
    .query(async () => {
      return [
        { provider: "google", displayName: "Google" },
        { provider: "credentials", displayName: "Email and password" },
      ];
    }),
  signup: publicProcedure
    .input(signupSchema)
    .output(
      z.object({
        id: z.string(),
        email: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const user = await signup(input);

        return {
          id: user.id,
          email: user.email,
        };
      } catch (error) {
        if (error instanceof AuthServiceError && error.code === "DUPLICATE_EMAIL") {
          throw new TRPCError({
            code: "CONFLICT",
            message: error.message,
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Unable to create account.",
        });
      }
    }),
  me: protectedProcedure
    .meta({ openapi: { method: "GET", path: getPath("/me"), tags: TAGS } })
    .input(zodUndefinedModel)
    .output(
      z.object({
        id: z.string(),
        name: z.string(),
        email: z.string(),
        image: z.string().nullable(),
      }),
    )
    .query(async ({ ctx }) => {
      return {
        id: ctx.dbUser.id,
        name: ctx.dbUser.name,
        email: ctx.dbUser.email,
        image: ctx.dbUser.image,
      };
    }),
});

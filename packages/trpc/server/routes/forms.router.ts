import { TRPCError } from "@trpc/server";
import {
  createForm,
  deleteForm,
  FormServiceError,
  getAllForms,
  getFormById,
  publishForm,
  reorderFields,
  unpublishForm,
  updateForm,
} from "@repo/services/forms";
import { createFormSchema } from "@repo/validators/create-form";
import { publishFormSchema } from "@repo/validators/publish-form";
import {
  deleteFormSchema,
  getFormByIdSchema,
  reorderFieldsSchema,
  updateFormSchema,
} from "@repo/validators/update-form";

import { protectedProcedure, router } from "../trpc";

function mapFormError(error: unknown): never {
  if (error instanceof FormServiceError) {
    if (error.code === "NOT_FOUND") {
      throw new TRPCError({ code: "NOT_FOUND", message: error.message });
    }

    if (error.code === "SLUG_TAKEN") {
      throw new TRPCError({ code: "CONFLICT", message: error.message });
    }

    throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
  }

  throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to complete request." });
}

export const formsRouter = router({
  create: protectedProcedure.input(createFormSchema).mutation(async ({ ctx, input }) => {
    try {
      return await createForm(ctx.dbUser.id, input);
    } catch (error) {
      mapFormError(error);
    }
  }),
  update: protectedProcedure.input(updateFormSchema).mutation(async ({ ctx, input }) => {
    try {
      return await updateForm(ctx.dbUser.id, input);
    } catch (error) {
      mapFormError(error);
    }
  }),
  delete: protectedProcedure.input(deleteFormSchema).mutation(async ({ ctx, input }) => {
    try {
      return await deleteForm(ctx.dbUser.id, input.id);
    } catch (error) {
      mapFormError(error);
    }
  }),
  publish: protectedProcedure.input(publishFormSchema).mutation(async ({ ctx, input }) => {
    try {
      return await publishForm(ctx.dbUser.id, input.id);
    } catch (error) {
      mapFormError(error);
    }
  }),
  unpublish: protectedProcedure.input(publishFormSchema).mutation(async ({ ctx, input }) => {
    try {
      return await unpublishForm(ctx.dbUser.id, input.id);
    } catch (error) {
      mapFormError(error);
    }
  }),
  getById: protectedProcedure.input(getFormByIdSchema).query(async ({ ctx, input }) => {
    try {
      return await getFormById(ctx.dbUser.id, input.id);
    } catch (error) {
      mapFormError(error);
    }
  }),
  getAllMine: protectedProcedure.query(async ({ ctx }) => {
    return getAllForms(ctx.dbUser.id);
  }),
  reorderFields: protectedProcedure.input(reorderFieldsSchema).mutation(async ({ ctx, input }) => {
    try {
      return await reorderFields(ctx.dbUser.id, input);
    } catch (error) {
      mapFormError(error);
    }
  }),
});

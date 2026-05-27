import { z } from "zod";

import { createFieldSchema } from "./createField.schema";
import { formVisibilitySchema, slugSchema } from "./createForm.schema";

export const updateFormSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(160),
  description: z.string().trim().max(2000).optional().nullable(),
  slug: slugSchema.optional(),
  visibility: formVisibilitySchema,
  fields: z.array(createFieldSchema).max(50, "A form can have at most 50 fields."),
});

export const deleteFormSchema = z.object({
  id: z.uuid(),
});

export const getFormByIdSchema = z.object({
  id: z.uuid(),
});

export const reorderFieldsSchema = z.object({
  formId: z.uuid(),
  fields: z
    .array(
      z.object({
        id: z.uuid(),
        order: z.number().int().min(0).max(200),
      }),
    )
    .min(1)
    .max(50),
});

export type UpdateFormInput = z.infer<typeof updateFormSchema>;
export type ReorderFieldsInput = z.infer<typeof reorderFieldsSchema>;

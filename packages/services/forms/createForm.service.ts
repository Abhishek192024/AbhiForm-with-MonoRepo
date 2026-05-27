import { db, formFields, forms } from "@repo/database";
import type { CreateFormInput } from "@repo/validators/create-form";

import { createUniqueSlug, normalizeFields } from "./helpers";

export async function createForm(userId: string, input: CreateFormInput) {
  const slug = await createUniqueSlug(input.title, input.slug);
  const normalizedFields = normalizeFields(input.fields);

  return db.transaction(async (tx) => {
    const [form] = await tx
      .insert(forms)
      .values({
        title: input.title,
        description: input.description?.trim() || null,
        slug,
        visibility: input.visibility,
        isPublished: false,
        userId,
      })
      .returning();

    if (!form) {
      throw new Error("Unable to create form.");
    }

    if (normalizedFields.length) {
      await tx.insert(formFields).values(
        normalizedFields.map((field) => ({
          formId: form.id,
          type: field.type,
          label: field.label,
          placeholder: field.placeholder,
          required: field.required,
          options: field.options,
          order: field.order,
        })),
      );
    }

    return form;
  });
}

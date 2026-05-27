import { and, db, eq, formFields, forms, inArray, not } from "@repo/database";
import type { UpdateFormInput } from "@repo/validators/update-form";

import { assertSlugAvailable, createUniqueSlug, getOwnedFormOrThrow, normalizeFields } from "./helpers";

export async function updateForm(userId: string, input: UpdateFormInput) {
  const existingForm = await getOwnedFormOrThrow(input.id, userId);
  const slug = input.slug ? input.slug : await createUniqueSlug(input.title, undefined, existingForm.id);

  if (input.slug) {
    await assertSlugAvailable(input.slug, existingForm.id);
  }

  const normalizedFields = normalizeFields(input.fields);

  return db.transaction(async (tx) => {
    const [updatedForm] = await tx
      .update(forms)
      .set({
        title: input.title,
        description: input.description?.trim() || null,
        slug,
        visibility: input.visibility,
        updatedAt: new Date(),
      })
      .where(and(eq(forms.id, existingForm.id), eq(forms.userId, userId)))
      .returning();

    const submittedFieldIds = normalizedFields.flatMap((field) => (field.id ? [field.id] : []));

    if (submittedFieldIds.length) {
      await tx
        .delete(formFields)
        .where(and(eq(formFields.formId, existingForm.id), not(inArray(formFields.id, submittedFieldIds))));
    } else {
      await tx.delete(formFields).where(eq(formFields.formId, existingForm.id));
    }

    for (const field of normalizedFields) {
      if (field.id) {
        await tx
          .update(formFields)
          .set({
            type: field.type,
            label: field.label,
            placeholder: field.placeholder,
            required: field.required,
            options: field.options,
            order: field.order,
          })
          .where(and(eq(formFields.id, field.id), eq(formFields.formId, existingForm.id)));
      } else {
        await tx.insert(formFields).values({
          formId: existingForm.id,
          type: field.type,
          label: field.label,
          placeholder: field.placeholder,
          required: field.required,
          options: field.options,
          order: field.order,
        });
      }
    }

    return updatedForm ?? existingForm;
  });
}

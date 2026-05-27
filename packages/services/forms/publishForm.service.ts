import { and, db, eq, forms } from "@repo/database";

import { getFieldsForForm, getOwnedFormOrThrow } from "./helpers";
import { FormServiceError } from "./errors";

export async function publishForm(userId: string, formId: string) {
  await getOwnedFormOrThrow(formId, userId);
  const fields = await getFieldsForForm(formId);

  if (!fields.length) {
    throw new FormServiceError("Add at least one field before publishing.", "INVALID_FIELDS");
  }

  const [form] = await db
    .update(forms)
    .set({
      isPublished: true,
      updatedAt: new Date(),
    })
    .where(and(eq(forms.id, formId), eq(forms.userId, userId)))
    .returning();

  return form;
}

export async function unpublishForm(userId: string, formId: string) {
  await getOwnedFormOrThrow(formId, userId);

  const [form] = await db
    .update(forms)
    .set({
      isPublished: false,
      updatedAt: new Date(),
    })
    .where(and(eq(forms.id, formId), eq(forms.userId, userId)))
    .returning();

  return form;
}

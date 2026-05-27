import { and, db, eq, formFields } from "@repo/database";
import type { ReorderFieldsInput } from "@repo/validators/update-form";

import { getOwnedFormOrThrow } from "./helpers";

export async function reorderFields(userId: string, input: ReorderFieldsInput) {
  await getOwnedFormOrThrow(input.formId, userId);

  await db.transaction(async (tx) => {
    for (const field of input.fields) {
      await tx
        .update(formFields)
        .set({ order: field.order })
        .where(and(eq(formFields.id, field.id), eq(formFields.formId, input.formId)));
    }
  });

  return { formId: input.formId };
}

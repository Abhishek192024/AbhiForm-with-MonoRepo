import { and, db, eq, forms } from "@repo/database";

import { getOwnedFormOrThrow } from "./helpers";

export async function deleteForm(userId: string, formId: string) {
  await getOwnedFormOrThrow(formId, userId);

  await db.delete(forms).where(and(eq(forms.id, formId), eq(forms.userId, userId)));

  return { id: formId };
}

import { count, desc, db, eq, forms, responses } from "@repo/database";

export async function getAllForms(userId: string) {
  const rows = await db
    .select()
    .from(forms)
    .where(eq(forms.userId, userId))
    .orderBy(desc(forms.updatedAt));

  return Promise.all(
    rows.map(async (form) => {
      const [responseCount] = await db
        .select({ count: count() })
        .from(responses)
        .where(eq(responses.formId, form.id));

      return {
        ...form,
        responseCount: responseCount?.count ?? 0,
      };
    }),
  );
}

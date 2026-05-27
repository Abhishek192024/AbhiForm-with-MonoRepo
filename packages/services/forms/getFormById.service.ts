import { getFieldsForForm, getOwnedFormOrThrow } from "./helpers";

export async function getFormById(userId: string, formId: string) {
  const form = await getOwnedFormOrThrow(formId, userId);
  const fields = await getFieldsForForm(form.id);

  return {
    ...form,
    fields,
  };
}

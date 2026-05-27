import { and, asc, db, eq, formFields, forms, ne } from "@repo/database";
import type { CreateFieldInput } from "@repo/validators/create-field";

import { FormServiceError } from "./errors";

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return slug || "untitled-form";
}

export async function createUniqueSlug(title: string, requestedSlug?: string, excludeFormId?: string) {
  const baseSlug = slugify(requestedSlug ?? title);
  let candidate = baseSlug;
  let suffix = 1;

  while (await slugExists(candidate, excludeFormId)) {
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }

  return candidate;
}

export async function assertSlugAvailable(slug: string, excludeFormId?: string) {
  if (await slugExists(slug, excludeFormId)) {
    throw new FormServiceError("A form with this slug already exists.", "SLUG_TAKEN");
  }
}

async function slugExists(slug: string, excludeFormId?: string) {
  const where = excludeFormId ? and(eq(forms.slug, slug), ne(forms.id, excludeFormId)) : eq(forms.slug, slug);
  const [existing] = await db.select({ id: forms.id }).from(forms).where(where).limit(1);
  return !!existing;
}

export async function getOwnedFormOrThrow(formId: string, userId: string) {
  const [form] = await db
    .select()
    .from(forms)
    .where(and(eq(forms.id, formId), eq(forms.userId, userId)))
    .limit(1);

  if (!form) {
    throw new FormServiceError("Form not found.", "NOT_FOUND");
  }

  return form;
}

export async function getFieldsForForm(formId: string) {
  return db.select().from(formFields).where(eq(formFields.formId, formId)).orderBy(asc(formFields.order));
}

export function normalizeFields(fields: CreateFieldInput[]) {
  return fields.map((field, index) => ({
    ...field,
    placeholder: field.placeholder?.trim() || null,
    options:
      field.type === "select" || field.type === "checkbox"
        ? [...new Set(field.options?.map((option) => option.trim()).filter(Boolean) ?? [])]
        : null,
    order: index,
  }));
}

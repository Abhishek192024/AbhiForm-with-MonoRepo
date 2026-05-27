import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { forms } from "./forms";
import { responseAnswers } from "./response-answers";

export const fieldType = pgEnum("field_type", [
  "text",
  "textarea",
  "email",
  "number",
  "select",
  "checkbox",
  "rating",
  "date",
]);

export const formFields = pgTable(
  "form_fields",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    formId: uuid("form_id")
      .notNull()
      .references(() => forms.id, { onDelete: "cascade" }),
    type: fieldType("type").notNull(),
    label: varchar("label", { length: 180 }).notNull(),
    placeholder: text("placeholder"),
    required: boolean("required").default(false).notNull(),
    options: jsonb("options").$type<string[]>(),
    order: integer("order").notNull().default(0),
  },
  (table) => ({
    formIdIdx: index("form_fields_form_id_idx").on(table.formId),
    formOrderIdx: index("form_fields_form_order_idx").on(table.formId, table.order),
  }),
);

export const formFieldsRelations = relations(formFields, ({ one, many }) => ({
  form: one(forms, {
    fields: [formFields.formId],
    references: [forms.id],
  }),
  answers: many(responseAnswers),
}));

export type FormField = typeof formFields.$inferSelect;
export type NewFormField = typeof formFields.$inferInsert;

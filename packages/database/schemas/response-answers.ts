import { relations } from "drizzle-orm";
import { index, jsonb, pgTable, uuid } from "drizzle-orm/pg-core";

import { formFields } from "./form-fields";
import { responses } from "./responses";

export const responseAnswers = pgTable(
  "response_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    responseId: uuid("response_id")
      .notNull()
      .references(() => responses.id, { onDelete: "cascade" }),
    fieldId: uuid("field_id")
      .notNull()
      .references(() => formFields.id, { onDelete: "cascade" }),
    value: jsonb("value").$type<string | number | boolean | string[] | null>().notNull(),
  },
  (table) => ({
    responseIdIdx: index("response_answers_response_id_idx").on(table.responseId),
    fieldIdIdx: index("response_answers_field_id_idx").on(table.fieldId),
  }),
);

export const responseAnswersRelations = relations(responseAnswers, ({ one }) => ({
  response: one(responses, {
    fields: [responseAnswers.responseId],
    references: [responses.id],
  }),
  field: one(formFields, {
    fields: [responseAnswers.fieldId],
    references: [formFields.id],
  }),
}));

export type ResponseAnswer = typeof responseAnswers.$inferSelect;
export type NewResponseAnswer = typeof responseAnswers.$inferInsert;

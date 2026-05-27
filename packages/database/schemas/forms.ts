import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { formFields } from "./form-fields";
import { responses } from "./responses";
import { users } from "./users";

export const formVisibility = pgEnum("form_visibility", ["private", "public"]);

export const forms = pgTable(
  "forms",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 160 }).notNull(),
    description: text("description"),
    slug: varchar("slug", { length: 180 }).notNull(),
    visibility: formVisibility("visibility").default("private").notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    slugIdx: uniqueIndex("forms_slug_idx").on(table.slug),
    userIdIdx: index("forms_user_id_idx").on(table.userId),
    publishedIdx: index("forms_published_idx").on(table.isPublished, table.visibility),
  }),
);

export const formsRelations = relations(forms, ({ one, many }) => ({
  user: one(users, {
    fields: [forms.userId],
    references: [users.id],
  }),
  fields: many(formFields),
  responses: many(responses),
}));

export type Form = typeof forms.$inferSelect;
export type NewForm = typeof forms.$inferInsert;

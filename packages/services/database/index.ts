import { db, sql } from "@repo/database";

export async function assertDatabaseConnection() {
  await db.execute(sql`select 1`);
}

export { db };

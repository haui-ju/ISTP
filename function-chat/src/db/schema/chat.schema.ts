import { pgTable, uuid, text, timestamp, boolean } from "drizzle-orm/pg-core"

export const chats = pgTable("chats", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", { enum: ["public", "private", "direct"] }).default("public"),
  createdBy: uuid("created_by").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

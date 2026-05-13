import { sql } from "drizzle-orm";
import { boolean, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const chatUsersTable = pgTable("chat_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username", { length: 32 }).notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  recoveryCodeHash: varchar("recovery_code_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
});

export const chatSessionsTable = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => chatUsersTable.id, { onDelete: "cascade" }),
  token: varchar("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
});

export const chatMessagesTable = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => chatUsersTable.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => chatUsersTable.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp("read_at", { withTimezone: true }),
  isDestroyed: boolean("is_destroyed").notNull().default(false),
});

export type ChatUser = typeof chatUsersTable.$inferSelect;
export type InsertChatUser = typeof chatUsersTable.$inferInsert;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
export type InsertChatMessage = typeof chatMessagesTable.$inferInsert;
export type ChatSession = typeof chatSessionsTable.$inferSelect;

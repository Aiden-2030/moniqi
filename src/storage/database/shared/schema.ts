import { pgTable, serial, timestamp, text, varchar, integer, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"


export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 博客文章表
export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    summary: text("summary").notNull(),
    content: text("content").notNull(),
    author: varchar("author", { length: 100 }).notNull().default("哄哄团队"),
    readTime: integer("read_time").notNull().default(5),
    coverEmoji: varchar("cover_emoji", { length: 10 }).notNull().default("📝"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("blog_posts_created_at_idx").on(table.createdAt),
  ]
);

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// 用户表
export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    username: varchar("username", { length: 50 }).unique().notNull(),
    password: varchar("password", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  }
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// 游戏记录表
export const gameRecords = pgTable(
  "game_records",
  {
    id: serial().primaryKey(),
    userId: integer("user_id").references(() => users.id).notNull(),
    scenario: varchar("scenario", { length: 255 }).notNull(),
    finalScore: integer("final_score").notNull(),
    result: varchar("result", { length: 50 }).notNull(),
    playedAt: timestamp("played_at", { withTimezone: true }).defaultNow().notNull(),
  }
);

export type GameRecord = typeof gameRecords.$inferSelect;
export type InsertGameRecord = typeof gameRecords.$inferInsert;

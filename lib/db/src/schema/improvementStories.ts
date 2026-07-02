import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

import { students } from "./students";

export const improvementStories = pgTable("improvement_stories", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  impact: text("impact").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertImprovementStorySchema = createInsertSchema(improvementStories).omit({
  id: true,
  createdAt: true,
});

export type ImprovementStory = typeof improvementStories.$inferSelect;
export type InsertImprovementStory = z.infer<typeof insertImprovementStorySchema>;

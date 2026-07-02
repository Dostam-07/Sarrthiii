import { Router, type IRouter } from "express";
import { desc, eq, gte, sql } from "drizzle-orm";
import { db, improvementStories, students } from "@workspace/db";
import { GetInsightsSummaryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/insights/summary", async (_req, res): Promise<void> => {
  const [{ totalStudents }] = await db
    .select({ totalStudents: sql<number>`count(*)::int` })
    .from(students);

  const [{ totalStories }] = await db
    .select({ totalStories: sql<number>`count(*)::int` })
    .from(improvementStories);

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [{ storiesThisWeek }] = await db
    .select({ storiesThisWeek: sql<number>`count(*)::int` })
    .from(improvementStories)
    .where(gte(improvementStories.createdAt, weekAgo));

  const categoryBreakdown = await db
    .select({
      category: improvementStories.category,
      count: sql<number>`count(*)::int`,
    })
    .from(improvementStories)
    .groupBy(improvementStories.category);

  const topStudents = await db
    .select({
      studentId: students.id,
      studentName: students.name,
      storyCount: sql<number>`count(${improvementStories.id})::int`,
    })
    .from(students)
    .innerJoin(improvementStories, eq(improvementStories.studentId, students.id))
    .groupBy(students.id, students.name)
    .orderBy(desc(sql`count(${improvementStories.id})`))
    .limit(5);

  const recentStories = await db
    .select({
      id: improvementStories.id,
      studentId: improvementStories.studentId,
      category: improvementStories.category,
      title: improvementStories.title,
      description: improvementStories.description,
      impact: improvementStories.impact,
      createdAt: improvementStories.createdAt,
      studentName: students.name,
      studentGrade: students.grade,
    })
    .from(improvementStories)
    .innerJoin(students, eq(improvementStories.studentId, students.id))
    .orderBy(desc(improvementStories.createdAt))
    .limit(10);

  res.json(
    GetInsightsSummaryResponse.parse({
      totalStudents,
      totalStories,
      storiesThisWeek,
      categoryBreakdown,
      topStudents,
      recentStories,
    }),
  );
});

export default router;

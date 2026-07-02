import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, improvementStories, students } from "@workspace/db";
import {
  CreateImprovementStoryBody,
  DeleteImprovementStoryParams,
  ListImprovementStoriesQueryParams,
  ListImprovementStoriesResponse,
  CreateImprovementStoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/improvement-stories", async (req, res): Promise<void> => {
  const query = ListImprovementStoriesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = await db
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
    .where(
      query.data.studentId !== undefined
        ? eq(improvementStories.studentId, query.data.studentId)
        : undefined,
    )
    .orderBy(desc(improvementStories.createdAt));

  res.json(ListImprovementStoriesResponse.parse(rows));
});

router.post("/improvement-stories", async (req, res): Promise<void> => {
  const parsed = CreateImprovementStoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(students)
    .where(eq(students.id, parsed.data.studentId));

  if (!student) {
    res.status(400).json({ error: "Student not found" });
    return;
  }

  const [story] = await db
    .insert(improvementStories)
    .values(parsed.data)
    .returning();

  res.status(201).json(CreateImprovementStoryResponse.parse(story));
});

router.delete("/improvement-stories/:id", async (req, res): Promise<void> => {
  const params = DeleteImprovementStoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [story] = await db
    .delete(improvementStories)
    .where(eq(improvementStories.id, params.data.id))
    .returning();

  if (!story) {
    res.status(404).json({ error: "Improvement story not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

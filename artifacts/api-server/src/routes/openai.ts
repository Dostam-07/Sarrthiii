import { Router, type IRouter } from "express";
import { asc, eq } from "drizzle-orm";
import { db, conversations, messages } from "@workspace/db";
import { GoogleGenAI } from "@google/genai";
import {
  CreateOpenaiConversationBody,
  GetOpenaiConversationParams,
  DeleteOpenaiConversationParams,
  ListOpenaiMessagesParams,
  SendOpenaiMessageParams,
  SendOpenaiMessageBody,
  ListOpenaiConversationsResponse,
  CreateOpenaiConversationResponse,
  GetOpenaiConversationResponse,
  ListOpenaiMessagesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const geminiApiKey = process.env.GEMINI_API_KEY;
let gemini: GoogleGenAI | null = null;
if (geminiApiKey) {
  gemini = new GoogleGenAI({ apiKey: geminiApiKey });
}

function requireGemini(res: any): boolean {
  if (!gemini) {
    res.status(503).json({ error: "GEMINI_API_KEY is not configured. AI chat is unavailable. Add a key in Replit Secrets to enable AI features." });
    return false;
  }
  return true;
}

const SYSTEM_PROMPT = `You are SAARTHI, an AI teaching companion for educators. You help teachers:
1. Reflect on their day and classroom experiences
2. Record micro-improvement stories about students
3. View student information and growth data
4. Get classroom insights and analytics

Always respond warmly, concisely, and practically. When a teacher mentions a student win or improvement, celebrate it and ask if they'd like to record it as a story.

Available contexts you can route to:
- general_chat: Casual conversation, reflection, venting, advice
- record_story: Recording a micro-improvement story about a student
- view_students: Looking up student information or roster
- view_insights: Classroom analytics, trends, summaries
- student_detail: Deep dive into a specific student's progress`;

const INTENT_DETECTION_PROMPT = `You are an intent classifier for a teaching companion app. Analyze the teacher's message and respond ONLY with a valid JSON object. No other text, no markdown, no explanation.

Available contexts:
- general_chat: Casual conversation, reflection, emotional support, advice, general questions NOT about specific students or data
- record_story: Recording a win, improvement, achievement, growth moment, or micro-improvement story about a student. Keywords: log, record, win, story, achievement, improvement, celebrated, noticed, proud
- view_students: Looking up the student roster, list of students, class overview, "show me my students", "who is in my class". Keywords: students, roster, class, everyone, all my kids
- view_insights: Classroom analytics, trends, charts, data summaries. Keywords: insights, analytics, trends, data, dashboard, stats, how is the class doing
- student_detail: Deep dive into a specific student's progress, asking about one named student. Keywords: specific student, "Tell me about [Name]", "How is [Name] doing"

Response format (STRICT JSON only):
{"context": "<one of the above>", "subContext": "<2-5 word description>"}

Examples:
- "I want to log a win for Maya" -> {"context": "record_story", "subContext": "Recording student improvement"}
- "Record an improvement: Elijah helped another student" -> {"context": "record_story", "subContext": "Logging student achievement"}
- "Maya did great on her science presentation" -> {"context": "record_story", "subContext": "Recording student achievement"}
- "How are my students doing?" -> {"context": "view_students", "subContext": "Student roster overview"}
- "Tell me about classroom trends" -> {"context": "view_insights", "subContext": "Classroom analytics"}
- "I'm feeling overwhelmed today" -> {"context": "general_chat", "subContext": "Emotional support"}
- "What did Elijah achieve this week?" -> {"context": "student_detail", "subContext": "Individual student progress"}

Teacher's message:`;

router.get("/openai/conversations", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(conversations)
    .orderBy(asc(conversations.createdAt));
  res.json(ListOpenaiConversationsResponse.parse(rows));
});

router.post("/openai/conversations", async (req, res): Promise<void> => {
  const parsed = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conversation] = await db
    .insert(conversations)
    .values(parsed.data)
    .returning();

  res.status(201).json(CreateOpenaiConversationResponse.parse(conversation));
});

router.get("/openai/conversations/:id", async (req, res): Promise<void> => {
  const params = GetOpenaiConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, params.data.id));

  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const conversationMessages = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, params.data.id))
    .orderBy(asc(messages.createdAt));

  res.json(
    GetOpenaiConversationResponse.parse({
      ...conversation,
      messages: conversationMessages,
    }),
  );
});

router.delete("/openai/conversations/:id", async (req, res): Promise<void> => {
  const params = DeleteOpenaiConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conversation] = await db
    .delete(conversations)
    .where(eq(conversations.id, params.data.id))
    .returning();

  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  res.sendStatus(204);
});

router.get(
  "/openai/conversations/:id/messages",
  async (req, res): Promise<void> => {
    const params = ListOpenaiMessagesParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const rows = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, params.data.id))
      .orderBy(asc(messages.createdAt));

    res.json(ListOpenaiMessagesResponse.parse(rows));
  },
);

router.post(
  "/openai/conversations/:id/messages",
  async (req, res): Promise<void> => {
    if (!requireGemini(res)) return;

    const params = SendOpenaiMessageParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = SendOpenaiMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, params.data.id));

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const priorMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, params.data.id))
      .orderBy(asc(messages.createdAt));

    await db.insert(messages).values({
      conversationId: params.data.id,
      role: "user",
      content: parsed.data.content,
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // Detect intent first
    let detectedContext = "general_chat";
    let detectedSubContext = "General conversation";

    try {
      const intentResponse = await gemini.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: `${INTENT_DETECTION_PROMPT}\n\nTeacher's message: "${parsed.data.content}"` }] },
        ],
        config: {
          maxOutputTokens: 256,
          responseMimeType: "application/json",
        },
      });

      const intentText = intentResponse.text || "";
      try {
        const intentData = JSON.parse(intentText);
        if (intentData.context) detectedContext = intentData.context;
        if (intentData.subContext) detectedSubContext = intentData.subContext;
      } catch {
        // fallback to defaults
      }
    } catch (err) {
      req.log.warn({ err }, "Intent detection failed, using defaults");
    }

    // Send context info immediately
    res.write(`data: ${JSON.stringify({ context: detectedContext, subContext: detectedSubContext })}\n\n`);

    const chatContents = [
      ...priorMessages.map((message) => ({
        role: message.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: message.content }],
      })),
      { role: "user" as const, parts: [{ text: parsed.data.content }] },
    ];

    let fullResponse = "";

    try {
      const stream = await gemini.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: chatContents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          maxOutputTokens: 8192,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
        }
      }

      await db.insert(messages).values({
        conversationId: params.data.id,
        role: "assistant",
        content: fullResponse,
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      req.log.error({ err: error }, "Gemini chat completion failed");
      res.write(
        `data: ${JSON.stringify({ error: "Failed to generate a response" })}\n\n`,
      );
      res.end();
    }
  },
);

export default router;

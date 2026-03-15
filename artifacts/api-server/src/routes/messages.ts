import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { routingMessagesTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";
import { LogMessageBody } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/messages", async (req, res) => {
  const limit = parseInt((req.query.limit as string) ?? "50");
  const messages = await db
    .select()
    .from(routingMessagesTable)
    .orderBy(desc(routingMessagesTable.createdAt))
    .limit(Math.min(limit, 200));
  res.json(messages);
});

router.post("/messages", async (req, res) => {
  const parsed = LogMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const [message] = await db.insert(routingMessagesTable).values({
    messageId: randomUUID(),
    ...parsed.data,
  }).returning();
  res.status(201).json(message);
});

export default router;

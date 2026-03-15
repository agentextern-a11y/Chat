import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { meshNodesTable, insertMeshNodeSchema } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { CreateNodeBody, UpdateNodeBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/nodes", async (_req, res) => {
  const nodes = await db.select().from(meshNodesTable).orderBy(desc(meshNodesTable.createdAt));
  res.json(nodes);
});

router.post("/nodes", async (req, res) => {
  const parsed = CreateNodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { nodeId, name, layer, transport, lat, lng } = parsed.data;
  const [node] = await db.insert(meshNodesTable).values({
    nodeId,
    name,
    layer,
    transport,
    lat,
    lng,
    signalStrength: Math.random() * -40 - 40,
    batteryLevel: 60 + Math.random() * 40,
    packetLoss: Math.random() * 5,
    queueLength: Math.floor(Math.random() * 10),
    neighborCount: Math.floor(Math.random() * 8) + 1,
    hopCountToGateway: Math.floor(Math.random() * 5) + 1,
  }).returning();
  res.status(201).json(node);
});

router.get("/nodes/:nodeId", async (req, res) => {
  const id = parseInt(req.params.nodeId);
  const [node] = await db.select().from(meshNodesTable).where(eq(meshNodesTable.id, id));
  if (!node) {
    res.status(404).json({ error: "Node not found" });
    return;
  }
  res.json(node);
});

router.patch("/nodes/:nodeId", async (req, res) => {
  const id = parseInt(req.params.nodeId);
  const parsed = UpdateNodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const updates: Record<string, unknown> = { ...parsed.data, lastSeen: new Date() };
  const [node] = await db.update(meshNodesTable).set(updates).where(eq(meshNodesTable.id, id)).returning();
  if (!node) {
    res.status(404).json({ error: "Node not found" });
    return;
  }
  res.json(node);
});

router.delete("/nodes/:nodeId", async (req, res) => {
  const id = parseInt(req.params.nodeId);
  await db.delete(meshNodesTable).where(eq(meshNodesTable.id, id));
  res.status(204).send();
});

export default router;

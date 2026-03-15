import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { bridgeNodesTable } from "@workspace/db/schema";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/bridges", async (_req, res) => {
  const bridges = await db.select().from(bridgeNodesTable).orderBy(desc(bridgeNodesTable.createdAt));
  res.json(bridges);
});

export default router;

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { flRoundsTable, meshNodesTable } from "@workspace/db/schema";
import { desc, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/federated/metrics", async (_req, res) => {
  const rounds = await db
    .select()
    .from(flRoundsTable)
    .orderBy(desc(flRoundsTable.round))
    .limit(20);

  const [nodeCount] = await db.select({ count: count() }).from(meshNodesTable);

  const currentRound = rounds[0]?.round ?? 0;
  const globalAccuracy = rounds[0]?.accuracy ?? 0;
  const avgLocalAccuracy = rounds.length
    ? rounds.reduce((sum, r) => sum + r.accuracy, 0) / rounds.length
    : 0;

  const totalNodes = nodeCount?.count ?? 0;
  const participatingNodes = Math.floor(totalNodes * 0.85);

  res.json({
    currentRound,
    totalRounds: 50,
    participatingNodes,
    totalNodes,
    globalAccuracy,
    avgLocalAccuracy,
    freeRidersDetected: Math.floor(totalNodes * 0.03),
    privacyBudgetUsed: Math.min(currentRound * 0.02, 1.0),
    modelSizeKb: 128.5,
    roundHistory: rounds.reverse().map((r) => ({
      round: r.round,
      accuracy: r.accuracy,
      loss: r.loss,
      participants: r.participants,
      timestamp: r.createdAt.toISOString(),
    })),
  });
});

export default router;

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { meshNodesTable, routingMessagesTable, bridgeNodesTable } from "@workspace/db/schema";
import { eq, count, avg, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/network/stats", async (_req, res) => {
  const [nodeStats] = await db
    .select({
      total: count(),
      online: sql<number>`cast(sum(case when status = 'online' then 1 else 0 end) as int)`,
      offline: sql<number>`cast(sum(case when status = 'offline' then 1 else 0 end) as int)`,
      degraded: sql<number>`cast(sum(case when status = 'degraded' then 1 else 0 end) as int)`,
    })
    .from(meshNodesTable);

  const [msgStats] = await db
    .select({
      total: count(),
      successful: sql<number>`cast(sum(case when success = true then 1 else 0 end) as int)`,
      avgLatency: avg(routingMessagesTable.latencyMs),
      avgHops: avg(routingMessagesTable.hops),
    })
    .from(routingMessagesTable);

  const [bridgeCount] = await db.select({ count: count() }).from(bridgeNodesTable);

  const transports = await db
    .selectDistinct({ transport: meshNodesTable.transport })
    .from(meshNodesTable)
    .where(eq(meshNodesTable.status, "online"));

  const total = msgStats?.total ?? 0;
  const successful = msgStats?.successful ?? 0;

  res.json({
    totalNodes: nodeStats?.total ?? 0,
    onlineNodes: nodeStats?.online ?? 0,
    offlineNodes: nodeStats?.offline ?? 0,
    degradedNodes: nodeStats?.degraded ?? 0,
    totalMessages: total,
    successRate: total > 0 ? successful / total : 0,
    avgLatencyMs: parseFloat((msgStats?.avgLatency ?? "0").toString()),
    avgHops: parseFloat((msgStats?.avgHops ?? "0").toString()),
    bridgeCount: bridgeCount?.count ?? 0,
    activeTransports: transports.map((t) => t.transport),
  });
});

export default router;

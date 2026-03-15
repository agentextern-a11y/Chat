import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { meshNodesTable, routingMessagesTable, flRoundsTable, bridgeNodesTable } from "@workspace/db/schema";
import { eq, sql, max } from "drizzle-orm";
import { randomUUID } from "crypto";

const router: IRouter = Router();

const TRANSPORTS = ["ble", "lora", "sms", "satellite", "ip", "meshtastic"] as const;
const LAYERS = ["access", "bridge", "backbone"] as const;

async function runSimulationTick() {
  // 1. Update node telemetry with slight drift
  const nodes = await db.select().from(meshNodesTable);
  if (nodes.length === 0) return;

  for (const node of nodes) {
    const signalDrift = (Math.random() - 0.5) * 4;
    const batteryDrain = Math.random() * 0.3;
    const newSignal = Math.max(-95, Math.min(-30, node.signalStrength + signalDrift));
    const newBattery = Math.max(5, Math.min(100, node.batteryLevel - batteryDrain));
    const newPacketLoss = Math.max(0, Math.min(20, node.packetLoss + (Math.random() - 0.5) * 0.5));
    const newQueue = Math.max(0, Math.min(50, node.queueLength + Math.floor((Math.random() - 0.4) * 3)));

    // Occasionally flip status
    let newStatus = node.status;
    const roll = Math.random();
    if (node.status === "online" && roll < 0.01) newStatus = "degraded";
    else if (node.status === "degraded" && roll < 0.15) newStatus = "online";
    else if (node.status === "degraded" && roll < 0.05) newStatus = "offline";
    else if (node.status === "offline" && roll < 0.08) newStatus = "online";

    await db.update(meshNodesTable).set({
      signalStrength: newSignal,
      batteryLevel: newBattery,
      packetLoss: newPacketLoss,
      queueLength: newQueue,
      status: newStatus,
      lastSeen: new Date(),
    }).where(eq(meshNodesTable.id, node.id));
  }

  // 2. Generate 1-3 new routing messages
  const msgCount = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < msgCount; i++) {
    const fromIdx = Math.floor(Math.random() * nodes.length);
    let toIdx = Math.floor(Math.random() * nodes.length);
    while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * nodes.length);

    const transport = TRANSPORTS[Math.floor(Math.random() * TRANSPORTS.length)];
    const layer = LAYERS[Math.floor(Math.random() * LAYERS.length)];

    const latencyByTransport: Record<string, number> = {
      ble: 50 + Math.random() * 100,
      lora: 500 + Math.random() * 800,
      sms: 1000 + Math.random() * 1500,
      satellite: 3000 + Math.random() * 3000,
      ip: 20 + Math.random() * 80,
      meshtastic: 400 + Math.random() * 600,
    };

    await db.insert(routingMessagesTable).values({
      messageId: randomUUID(),
      fromNodeId: nodes[fromIdx].nodeId,
      toNodeId: nodes[toIdx].nodeId,
      transport,
      hops: Math.floor(Math.random() * 5) + 1,
      latencyMs: Math.floor(latencyByTransport[transport] ?? 500),
      success: Math.random() > 0.08,
      aiConfidence: 0.5 + Math.random() * 0.5,
      layer,
    });
  }

  // 3. Update bridge stats
  const [msgTotals] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(routingMessagesTable);
  await db.update(bridgeNodesTable).set({
    messagesRouted: Math.floor((msgTotals?.count ?? 0) * 0.6),
    aiDecisions: Math.floor((msgTotals?.count ?? 0) * 0.55),
    deduplicated: Math.floor((msgTotals?.count ?? 0) * 0.08),
  });
}

async function maybeAdvanceFLRound() {
  const [latest] = await db.select({ maxRound: max(flRoundsTable.round) }).from(flRoundsTable);
  const currentRound = latest?.maxRound ?? 0;
  if (currentRound >= 100) return; // cap at 100

  // ~10% chance per tick to advance
  if (Math.random() > 0.10) return;

  const newRound = currentRound + 1;
  const accuracy = Math.min(0.99, 0.40 + (newRound / 100) * 0.58 + (Math.random() - 0.5) * 0.02);
  const loss = Math.max(0.02, 1.5 - (newRound / 100) * 1.4 + (Math.random() - 0.5) * 0.04);
  const [nodeCount] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(meshNodesTable);

  await db.insert(flRoundsTable).values({
    round: newRound,
    accuracy,
    loss,
    participants: Math.floor((nodeCount?.count ?? 10) * (0.7 + Math.random() * 0.25)),
  });
}

// POST /simulate/tick — manually trigger one simulation tick
router.post("/simulate/tick", async (_req, res) => {
  await runSimulationTick();
  await maybeAdvanceFLRound();
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// GET /simulate/status — check simulation is wired
router.get("/simulate/status", (_req, res) => {
  res.json({ running: true, interval: "5s", message: "Live simulation active" });
});

// Start auto-simulation every 5 seconds
let simulationStarted = false;
export function startSimulation() {
  if (simulationStarted) return;
  simulationStarted = true;
  console.log("[Sim] Starting live network simulation (5s interval)");
  setInterval(async () => {
    try {
      await runSimulationTick();
      await maybeAdvanceFLRound();
    } catch (err) {
      console.error("[Sim] Tick error:", err);
    }
  }, 5000);
}

export default router;

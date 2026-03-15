import { db, meshNodesTable, bridgeNodesTable, routingMessagesTable, flRoundsTable } from "@workspace/db";
import { randomUUID } from "crypto";

async function seed() {
  console.log("Seeding OmniMesh Nexus data...");

  // Seed mesh nodes
  const transports = ["ble", "lora", "sms", "satellite", "ip", "meshtastic"] as const;
  const layers = ["access", "bridge", "backbone"] as const;
  const statuses = ["online", "online", "online", "degraded", "offline"] as const;

  const nodeData = [
    { nodeId: "node-alpha-001", name: "Alpha-001", layer: "access" as const, transport: "ble" as const, lat: 37.7749, lng: -122.4194 },
    { nodeId: "node-alpha-002", name: "Alpha-002", layer: "access" as const, transport: "lora" as const, lat: 37.7751, lng: -122.4180 },
    { nodeId: "node-alpha-003", name: "Alpha-003", layer: "access" as const, transport: "ble" as const, lat: 37.7760, lng: -122.4200 },
    { nodeId: "node-alpha-004", name: "Alpha-004", layer: "access" as const, transport: "meshtastic" as const, lat: 37.7740, lng: -122.4170 },
    { nodeId: "node-alpha-005", name: "Alpha-005", layer: "access" as const, transport: "lora" as const, lat: 37.7735, lng: -122.4210 },
    { nodeId: "bridge-beta-001", name: "Bridge-Beta-001", layer: "bridge" as const, transport: "ip" as const, lat: 37.7755, lng: -122.4190 },
    { nodeId: "bridge-beta-002", name: "Bridge-Beta-002", layer: "bridge" as const, transport: "lora" as const, lat: 37.7765, lng: -122.4185 },
    { nodeId: "backbone-gamma-001", name: "Gamma-Backbone-001", layer: "backbone" as const, transport: "satellite" as const, lat: 37.7800, lng: -122.4160 },
    { nodeId: "backbone-gamma-002", name: "Gamma-Backbone-002", layer: "backbone" as const, transport: "ip" as const, lat: 37.7810, lng: -122.4140 },
    { nodeId: "node-delta-001", name: "Delta-001", layer: "access" as const, transport: "sms" as const, lat: 37.7720, lng: -122.4220 },
    { nodeId: "node-delta-002", name: "Delta-002", layer: "access" as const, transport: "ble" as const, lat: 37.7715, lng: -122.4200 },
    { nodeId: "node-delta-003", name: "Delta-003", layer: "access" as const, transport: "lora" as const, lat: 37.7710, lng: -122.4185 },
  ];

  for (const node of nodeData) {
    try {
      await db.insert(meshNodesTable).values({
        ...node,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        signalStrength: -(40 + Math.random() * 50),
        batteryLevel: 20 + Math.random() * 80,
        packetLoss: Math.random() * 8,
        queueLength: Math.floor(Math.random() * 15),
        neighborCount: Math.floor(Math.random() * 6) + 1,
        hopCountToGateway: Math.floor(Math.random() * 4) + 1,
      }).onConflictDoNothing();
    } catch {}
  }

  // Seed bridge nodes
  const bridgeData = [
    { bridgeId: "omnimesh-bridge-001", name: "OmniMesh Bridge Alpha", lat: 37.7755, lng: -122.4190 },
    { bridgeId: "omnimesh-bridge-002", name: "OmniMesh Bridge Beta", lat: 37.7765, lng: -122.4185 },
  ];

  for (const bridge of bridgeData) {
    try {
      await db.insert(bridgeNodesTable).values({
        ...bridge,
        status: "online",
        accessNodesCount: Math.floor(Math.random() * 6) + 3,
        backboneNodesCount: Math.floor(Math.random() * 3) + 1,
        messagesRouted: Math.floor(Math.random() * 5000) + 1000,
        deduplicated: Math.floor(Math.random() * 500) + 100,
        aiDecisions: Math.floor(Math.random() * 3000) + 500,
      }).onConflictDoNothing();
    } catch {}
  }

  // Seed routing messages
  const nodeIds = nodeData.map(n => n.nodeId);
  const msgTransports = ["ble", "lora", "sms", "satellite", "ip", "meshtastic"] as const;
  const msgLayers = ["access", "bridge", "backbone"] as const;

  for (let i = 0; i < 60; i++) {
    const fromIdx = Math.floor(Math.random() * nodeIds.length);
    let toIdx = Math.floor(Math.random() * nodeIds.length);
    while (toIdx === fromIdx) toIdx = Math.floor(Math.random() * nodeIds.length);

    try {
      await db.insert(routingMessagesTable).values({
        messageId: randomUUID(),
        fromNodeId: nodeIds[fromIdx],
        toNodeId: nodeIds[toIdx],
        transport: msgTransports[Math.floor(Math.random() * msgTransports.length)],
        hops: Math.floor(Math.random() * 5) + 1,
        latencyMs: Math.floor(Math.random() * 2000) + 50,
        success: Math.random() > 0.1,
        aiConfidence: 0.6 + Math.random() * 0.4,
        layer: msgLayers[Math.floor(Math.random() * msgLayers.length)],
      }).onConflictDoNothing();
    } catch {}
  }

  // Seed FL rounds
  for (let round = 1; round <= 25; round++) {
    const accuracy = 0.4 + (round / 25) * 0.55 + (Math.random() - 0.5) * 0.03;
    const loss = 1.5 - (round / 25) * 1.2 + (Math.random() - 0.5) * 0.05;
    try {
      await db.insert(flRoundsTable).values({
        round,
        accuracy: Math.min(0.99, Math.max(0.1, accuracy)),
        loss: Math.max(0.05, loss),
        participants: Math.floor(nodeIds.length * (0.7 + Math.random() * 0.25)),
      }).onConflictDoNothing();
    } catch {}
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});

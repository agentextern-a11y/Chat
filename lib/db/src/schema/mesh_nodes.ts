import { pgTable, serial, text, real, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const layerEnum = pgEnum("layer", ["access", "bridge", "backbone"]);
export const transportEnum = pgEnum("transport", ["ble", "lora", "sms", "qr", "satellite", "ip", "meshtastic"]);
export const nodeStatusEnum = pgEnum("node_status", ["online", "offline", "degraded"]);
export const urgencyEnum = pgEnum("urgency", ["low", "normal", "high", "critical"]);

export const meshNodesTable = pgTable("mesh_nodes", {
  id: serial("id").primaryKey(),
  nodeId: text("node_id").notNull().unique(),
  name: text("name").notNull(),
  layer: layerEnum("layer").notNull(),
  transport: transportEnum("transport").notNull(),
  status: nodeStatusEnum("status").notNull().default("online"),
  signalStrength: real("signal_strength").notNull().default(0),
  batteryLevel: real("battery_level").notNull().default(100),
  packetLoss: real("packet_loss").notNull().default(0),
  queueLength: integer("queue_length").notNull().default(0),
  neighborCount: integer("neighbor_count").notNull().default(0),
  hopCountToGateway: integer("hop_count_to_gateway").notNull().default(1),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  lastSeen: timestamp("last_seen").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMeshNodeSchema = createInsertSchema(meshNodesTable).omit({ id: true, createdAt: true, lastSeen: true });
export type InsertMeshNode = z.infer<typeof insertMeshNodeSchema>;
export type MeshNode = typeof meshNodesTable.$inferSelect;

export const bridgeNodesTable = pgTable("bridge_nodes", {
  id: serial("id").primaryKey(),
  bridgeId: text("bridge_id").notNull().unique(),
  name: text("name").notNull(),
  accessNodesCount: integer("access_nodes_count").notNull().default(0),
  backboneNodesCount: integer("backbone_nodes_count").notNull().default(0),
  messagesRouted: integer("messages_routed").notNull().default(0),
  deduplicated: integer("deduplicated").notNull().default(0),
  aiDecisions: integer("ai_decisions").notNull().default(0),
  status: nodeStatusEnum("status").notNull().default("online"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBridgeNodeSchema = createInsertSchema(bridgeNodesTable).omit({ id: true, createdAt: true });
export type InsertBridgeNode = z.infer<typeof insertBridgeNodeSchema>;
export type BridgeNode = typeof bridgeNodesTable.$inferSelect;

export const routingMessagesTable = pgTable("routing_messages", {
  id: serial("id").primaryKey(),
  messageId: text("message_id").notNull().unique(),
  fromNodeId: text("from_node_id").notNull(),
  toNodeId: text("to_node_id").notNull(),
  transport: transportEnum("transport").notNull(),
  hops: integer("hops").notNull().default(1),
  latencyMs: integer("latency_ms").notNull().default(0),
  success: boolean("success").notNull().default(true),
  aiConfidence: real("ai_confidence").notNull().default(0.9),
  layer: layerEnum("layer").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRoutingMessageSchema = createInsertSchema(routingMessagesTable).omit({ id: true, createdAt: true });
export type InsertRoutingMessage = z.infer<typeof insertRoutingMessageSchema>;
export type RoutingMessage = typeof routingMessagesTable.$inferSelect;

export const flRoundsTable = pgTable("fl_rounds", {
  id: serial("id").primaryKey(),
  round: integer("round").notNull(),
  accuracy: real("accuracy").notNull(),
  loss: real("loss").notNull(),
  participants: integer("participants").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type FLRound = typeof flRoundsTable.$inferSelect;

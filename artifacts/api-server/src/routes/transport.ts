import { Router, type IRouter } from "express";
import { PredictTransportBody } from "@workspace/api-zod";

const router: IRouter = Router();

const TRANSPORTS = ["ble", "lora", "sms", "qr", "satellite", "ip", "meshtastic"] as const;

function simulateTransportScore(
  transport: string,
  urgency: string,
  messageSize: number
): number {
  const base: Record<string, number> = {
    ble: 0.7,
    lora: 0.65,
    sms: 0.55,
    qr: 0.3,
    satellite: 0.5,
    ip: 0.85,
    meshtastic: 0.75,
  };

  let score = base[transport] ?? 0.5;

  if (urgency === "critical") {
    if (transport === "satellite") score += 0.2;
    if (transport === "ip") score += 0.1;
    if (transport === "ble") score -= 0.1;
  } else if (urgency === "high") {
    if (transport === "lora") score += 0.1;
    if (transport === "meshtastic") score += 0.05;
  }

  if (messageSize > 5000) {
    if (transport === "ble") score -= 0.2;
    if (transport === "ip") score += 0.15;
    if (transport === "satellite") score += 0.1;
  }

  score += (Math.random() - 0.5) * 0.1;
  return Math.max(0, Math.min(1, score));
}

router.post("/transport/predict", (req, res) => {
  const parsed = PredictTransportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { urgency, messageSize } = parsed.data;

  const scores: Record<string, number> = {};
  for (const t of TRANSPORTS) {
    scores[t] = simulateTransportScore(t, urgency, messageSize);
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const recommended = sorted[0][0];
  const confidence = sorted[0][1];
  const fallbacks = sorted.slice(1, 3).map(([t]) => t);

  const latencyMap: Record<string, number> = {
    ble: 50,
    lora: 800,
    sms: 1500,
    qr: 2000,
    satellite: 5000,
    ip: 30,
    meshtastic: 600,
  };

  res.json({
    recommended,
    scores,
    confidence,
    fallbacks,
    estimatedLatencyMs: latencyMap[recommended] ?? 500,
    estimatedSuccess: confidence,
  });
});

export default router;

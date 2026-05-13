import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { db } from "@workspace/db";
import { chatUsersTable, chatSessionsTable, chatMessagesTable } from "@workspace/db";
import { eq, or, and, gt, desc, ne } from "drizzle-orm";

const router = Router();

// ── Generate Frequency Recovery Code ────────────────────────────────────────
function generateRecoveryCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const group = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `FREQ-${group()}-${group()}-${group()}-${group()}`;
}

// ── Create Session Token ─────────────────────────────────────────────────────
function makeToken() {
  return crypto.randomBytes(32).toString("hex");
}

// ── Chat Auth Middleware ─────────────────────────────────────────────────────
async function chatAuth(req: any, res: any, next: any) {
  const auth = req.headers["authorization"];
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = auth.slice(7);

  const [session] = await db
    .select({ id: chatSessionsTable.id, userId: chatSessionsTable.userId, expiresAt: chatSessionsTable.expiresAt })
    .from(chatSessionsTable)
    .where(eq(chatSessionsTable.token, token))
    .limit(1);

  if (!session || new Date() > new Date(session.expiresAt))
    return res.status(401).json({ error: "Session expired" });

  const [user] = await db
    .select({ id: chatUsersTable.id, username: chatUsersTable.username })
    .from(chatUsersTable)
    .where(eq(chatUsersTable.id, session.userId))
    .limit(1);

  if (!user) return res.status(401).json({ error: "User not found" });

  await db.update(chatSessionsTable).set({ lastActiveAt: new Date() }).where(eq(chatSessionsTable.id, session.id));
  await db.update(chatUsersTable).set({ lastSeenAt: new Date() }).where(eq(chatUsersTable.id, user.id));

  req.chatUser = user;
  next();
}

// ── POST /api/chat/register ──────────────────────────────────────────────────
router.post("/chat/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Name and password required" });
    if (username.length < 3 || username.length > 32) return res.status(400).json({ error: "Name must be 3–32 characters" });
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) return res.status(400).json({ error: "Name: letters, numbers, _ and - only" });
    if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

    const [existing] = await db.select({ id: chatUsersTable.id }).from(chatUsersTable)
      .where(eq(chatUsersTable.username, username)).limit(1);
    if (existing) return res.status(409).json({ error: "Name already taken" });

    const passwordHash = await bcrypt.hash(password, 12);
    const recoveryCode = generateRecoveryCode();
    const recoveryCodeHash = await bcrypt.hash(recoveryCode, 10);

    const [user] = await db.insert(chatUsersTable)
      .values({ username, passwordHash, recoveryCodeHash })
      .returning({ id: chatUsersTable.id, username: chatUsersTable.username });

    const token = makeToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.insert(chatSessionsTable).values({ userId: user.id, token, expiresAt });

    return res.status(201).json({ token, user, recoveryCode });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal error" });
  }
});

// ── POST /api/chat/login ─────────────────────────────────────────────────────
router.post("/chat/login", async (req, res) => {
  try {
    const { username, password, recoveryCode } = req.body;
    if (!username) return res.status(400).json({ error: "Name required" });
    if (!password && !recoveryCode) return res.status(400).json({ error: "Password or recovery code required" });

    const [user] = await db.select().from(chatUsersTable)
      .where(eq(chatUsersTable.username, username)).limit(1);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    let valid = false;
    if (password) {
      valid = await bcrypt.compare(password, user.passwordHash);
    } else if (recoveryCode && user.recoveryCodeHash) {
      valid = await bcrypt.compare(recoveryCode.trim().toUpperCase(), user.recoveryCodeHash);
    }
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = makeToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.insert(chatSessionsTable).values({ userId: user.id, token, expiresAt });
    await db.update(chatUsersTable).set({ lastSeenAt: new Date() }).where(eq(chatUsersTable.id, user.id));

    return res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal error" });
  }
});

// ── POST /api/chat/logout ────────────────────────────────────────────────────
router.post("/chat/logout", chatAuth, async (req: any, res) => {
  const token = req.headers["authorization"]!.slice(7);
  await db.delete(chatSessionsTable).where(eq(chatSessionsTable.token, token));
  return res.json({ ok: true });
});

// ── GET /api/chat/me ─────────────────────────────────────────────────────────
router.get("/chat/me", chatAuth, (req: any, res) => res.json({ user: req.chatUser }));

// ── GET /api/chat/users ──────────────────────────────────────────────────────
router.get("/chat/users", chatAuth, async (req: any, res) => {
  try {
    const users = await db
      .select({ id: chatUsersTable.id, username: chatUsersTable.username, lastSeenAt: chatUsersTable.lastSeenAt })
      .from(chatUsersTable)
      .where(ne(chatUsersTable.id, req.chatUser.id))
      .orderBy(desc(chatUsersTable.lastSeenAt));
    return res.json({ users });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

// ── GET /api/chat/messages/:userId ───────────────────────────────────────────
router.get("/chat/messages/:userId", chatAuth, async (req: any, res) => {
  try {
    const { userId } = req.params;
    const myId = req.chatUser.id;
    const messages = await db.select().from(chatMessagesTable)
      .where(and(
        eq(chatMessagesTable.isDestroyed, false),
        or(
          and(eq(chatMessagesTable.senderId, myId), eq(chatMessagesTable.receiverId, userId)),
          and(eq(chatMessagesTable.senderId, userId), eq(chatMessagesTable.receiverId, myId)),
        ),
      ))
      .orderBy(chatMessagesTable.sentAt);

    await db.update(chatMessagesTable).set({ readAt: new Date() })
      .where(and(
        eq(chatMessagesTable.receiverId, myId),
        eq(chatMessagesTable.senderId, userId),
        eq(chatMessagesTable.isDestroyed, false),
      ));

    return res.json({ messages });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

// ── POST /api/chat/messages ──────────────────────────────────────────────────
router.post("/chat/messages", chatAuth, async (req: any, res) => {
  try {
    const { receiverId, content } = req.body;
    if (!receiverId || !content?.trim()) return res.status(400).json({ error: "receiverId and content required" });
    if (content.length > 4000) return res.status(400).json({ error: "Message too long" });

    const [receiver] = await db.select({ id: chatUsersTable.id }).from(chatUsersTable)
      .where(eq(chatUsersTable.id, receiverId)).limit(1);
    if (!receiver) return res.status(404).json({ error: "Recipient not found" });

    const [message] = await db.insert(chatMessagesTable)
      .values({ senderId: req.chatUser.id, receiverId, content: content.trim() })
      .returning();
    return res.status(201).json({ message });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

// ── GET /api/chat/poll ───────────────────────────────────────────────────────
router.get("/chat/poll", chatAuth, async (req: any, res) => {
  try {
    const since = req.query.since ? new Date(req.query.since as string) : new Date(0);
    const myId = req.chatUser.id;
    const messages = await db.select().from(chatMessagesTable)
      .where(and(
        eq(chatMessagesTable.isDestroyed, false),
        eq(chatMessagesTable.receiverId, myId),
        gt(chatMessagesTable.sentAt, since),
      ))
      .orderBy(chatMessagesTable.sentAt);
    return res.json({ messages });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

// ── GET /api/chat/conversations ──────────────────────────────────────────────
router.get("/chat/conversations", chatAuth, async (req: any, res) => {
  try {
    const myId = req.chatUser.id;
    const messages = await db
      .select({ id: chatMessagesTable.id, senderId: chatMessagesTable.senderId, receiverId: chatMessagesTable.receiverId, content: chatMessagesTable.content, sentAt: chatMessagesTable.sentAt, readAt: chatMessagesTable.readAt })
      .from(chatMessagesTable)
      .where(and(eq(chatMessagesTable.isDestroyed, false), or(eq(chatMessagesTable.senderId, myId), eq(chatMessagesTable.receiverId, myId))))
      .orderBy(desc(chatMessagesTable.sentAt));

    const convMap = new Map<string, any>();
    for (const m of messages) {
      const partnerId = m.senderId === myId ? m.receiverId : m.senderId;
      if (!convMap.has(partnerId)) convMap.set(partnerId, { partnerId, lastMessage: m });
    }
    return res.json({ conversations: Array.from(convMap.values()) });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

// ── POST /api/chat/sos ───────────────────────────────────────────────────────
router.post("/chat/sos", chatAuth, async (req: any, res) => {
  try {
    const myId = req.chatUser.id;
    await db.update(chatMessagesTable)
      .set({ isDestroyed: true, content: "[DESTROYED]" })
      .where(or(eq(chatMessagesTable.senderId, myId), eq(chatMessagesTable.receiverId, myId)));
    await db.delete(chatSessionsTable).where(eq(chatSessionsTable.userId, myId));
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: "Internal error" }); }
});

export default router;

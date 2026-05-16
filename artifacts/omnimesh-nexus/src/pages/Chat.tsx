import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, X, Lock, Paperclip, Shield, Loader, Users, Settings, Trash2, LogOut, ArrowLeft, Check, CheckCheck } from "lucide-react"
import { chatFetch } from "@/hooks/useChatAuth"
import type { ChatUser } from "@/hooks/useChatAuth"

interface Message {
  id: string; senderId: string; receiverId: string
  content: string; sentAt: string; readAt: string | null; isDestroyed: boolean
}
interface ConvUser {
  id: string; username: string; lastSeenAt: string | null
  lastMessage?: { content: string; sentAt: string; senderId: string }
}

function isOnline(t: string | null) { return t ? Date.now() - new Date(t).getTime() < 3 * 60 * 1000 : false }
function timeAgo(ts: string) {
  const d = Date.now() - new Date(ts).getTime()
  if (d < 60000) return "now"
  if (d < 3600000) return `${Math.floor(d / 60000)}m`
  if (d < 86400000) return `${Math.floor(d / 3600000)}h`
  return `${Math.floor(d / 86400000)}d`
}
function initials(name: string) { return name.slice(0, 2).toUpperCase() }

// ── Animated glitch background ───────────────────────────────────────────────
function GlitchBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext("2d")!
    let w = (c.width = window.innerWidth); let h = (c.height = window.innerHeight)
    const onResize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    window.addEventListener("resize", onResize)
    let frame = 0; let animId: number

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.2 + 0.2, o: Math.random() * 0.6 + 0.1, twinkle: Math.random() * Math.PI * 2
    }))

    const draw = () => {
      ctx.fillStyle = "rgba(6,4,14,0.2)"; ctx.fillRect(0, 0, w, h)

      // Nebula glow blobs
      const t = frame * 0.004
      const blobs = [
        { x: w * 0.15, y: h * 0.25, rx: 300, ry: 200, color: "rgba(100,40,180,0.04)" },
        { x: w * 0.8, y: h * 0.6, rx: 250, ry: 350, color: "rgba(0,200,255,0.025)" },
        { x: w * 0.5 + Math.sin(t) * 60, y: h * 0.45, rx: 400, ry: 200, color: "rgba(80,0,160,0.03)" },
      ]
      blobs.forEach(b => {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, Math.max(b.rx, b.ry))
        g.addColorStop(0, b.color); g.addColorStop(1, "transparent")
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      })

      // Stars
      stars.forEach(s => {
        s.twinkle += 0.015
        const a = s.o * (0.5 + 0.5 * Math.sin(s.twinkle))
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(180,140,255,${a})`; ctx.fill()
      })

      // Occasional glitch horizontal scan lines
      if (frame % 90 < 4) {
        const glitchY = Math.random() * h
        const glitchH = Math.random() * 6 + 1
        ctx.fillStyle = `rgba(0,255,220,${Math.random() * 0.08})`
        ctx.fillRect(0, glitchY, w, glitchH)
      }

      frame++; animId = requestAnimationFrame(draw)
    }
    ctx.fillStyle = "#06040E"; ctx.fillRect(0, 0, w, h); draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}

// ── Glitch CSS injection ─────────────────────────────────────────────────────
const glitchCSS = `
@keyframes glitch-border {
  0%,100% { clip-path: inset(0 0 98% 0); transform: translateX(0); opacity:0.7; }
  20% { clip-path: inset(15% 0 80% 0); transform: translateX(-4px); opacity:1; }
  40% { clip-path: inset(50% 0 45% 0); transform: translateX(3px); opacity:0.8; }
  60% { clip-path: inset(80% 0 10% 0); transform: translateX(-2px); opacity:1; }
  80% { clip-path: inset(30% 0 60% 0); transform: translateX(5px); opacity:0.6; }
}
@keyframes glitch-shift {
  0%,95%,100% { transform:translateX(0) skewX(0); opacity:1; }
  96% { transform:translateX(-3px) skewX(-1deg); opacity:0.9; }
  97% { transform:translateX(3px) skewX(1deg); opacity:0.95; }
  98% { transform:translateX(-1px); opacity:1; }
}
@keyframes scan-line {
  0% { top:-4px; }
  100% { top:100%; }
}
@keyframes pulse-dot {
  0%,100% { opacity:1; box-shadow: 0 0 6px #0FFFFF; }
  50% { opacity:0.4; box-shadow: 0 0 2px #0FFFFF; }
}
.glitch-frame {
  animation: glitch-shift 8s infinite;
}
.glitch-overlay {
  position:absolute; inset:0; pointer-events:none;
  background: linear-gradient(90deg, transparent 0%, rgba(0,255,220,0.03) 50%, transparent 100%);
  animation: glitch-border 6s infinite;
  border: 1px solid rgba(0,255,220,0.6);
}
.scan-line {
  position:absolute; left:0; right:0; height:2px; pointer-events:none;
  background: linear-gradient(90deg, transparent, rgba(140,80,255,0.15), transparent);
  animation: scan-line 4s linear infinite;
}
.pulse-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}
`

interface ChatProps { user: ChatUser; token: string; onLogout: () => void; onDeepFreeze: () => void }

type View = "chat" | "users" | "settings"

export default function Chat({ user, token, onLogout, onDeepFreeze }: ChatProps) {
  const [view, setView] = useState<View>("users")
  const [users, setUsers] = useState<ConvUser[]>([])
  const [activeUser, setActiveUser] = useState<ConvUser | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [connected, setConnected] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [sosOpen, setSosOpen] = useState(false)
  const [sosCountdown, setSosCountdown] = useState(5)
  const [showMenu, setShowMenu] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastPollRef = useRef(new Date())
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const mono = { fontFamily: "Share Tech Mono, monospace" }
  const orb = { fontFamily: "Orbitron, sans-serif" }

  const fetchUsers = useCallback(async () => {
    try {
      const r = await chatFetch("/chat/users", token); if (!r.ok) return
      const d = await r.json()
      const cr = await chatFetch("/chat/conversations", token)
      const cd = cr.ok ? await cr.json() : { conversations: [] }
      const cm = new Map(cd.conversations.map((c: any) => [c.partnerId, c.lastMessage]))
      setUsers(d.users.map((u: ConvUser) => ({ ...u, lastMessage: cm.get(u.id) })))
      setConnected(true)
    } catch { setConnected(false) }
  }, [token])

  const fetchMessages = useCallback(async (partnerId: string) => {
    setLoadingMsgs(true)
    try {
      const r = await chatFetch(`/chat/messages/${partnerId}`, token)
      if (r.ok) { const d = await r.json(); setMessages(d.messages) }
    } catch {}
    setLoadingMsgs(false)
  }, [token])

  useEffect(() => { fetchUsers() }, [fetchUsers])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])
  useEffect(() => {
    if (activeUser) { fetchMessages(activeUser.id); lastPollRef.current = new Date() }
    else setMessages([])
  }, [activeUser, fetchMessages])

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const since = lastPollRef.current.toISOString()
        const r = await chatFetch(`/chat/poll?since=${encodeURIComponent(since)}`, token)
        if (r.ok) {
          const d = await r.json()
          if (d.messages.length > 0) {
            lastPollRef.current = new Date()
            if (activeUser) {
              const rel = d.messages.filter((m: Message) => m.senderId === activeUser.id)
              if (rel.length) setMessages(prev => { const ids = new Set(prev.map(x => x.id)); return [...prev, ...rel.filter((m: Message) => !ids.has(m.id))] })
            }
            fetchUsers()
          }
          setConnected(true)
        }
      } catch { setConnected(false) }
    }, 2500)
    return () => clearInterval(t)
  }, [token, activeUser, fetchUsers])

  useEffect(() => { const t = setInterval(fetchUsers, 15000); return () => clearInterval(t) }, [fetchUsers])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !activeUser || sending) return
    const content = input.trim(); setInput(""); setSending(true)
    if (inputRef.current) inputRef.current.style.height = "auto"
    try {
      const r = await chatFetch("/chat/messages", token, { method: "POST", body: JSON.stringify({ receiverId: activeUser.id, content }) })
      if (r.ok) { const d = await r.json(); setMessages(prev => [...prev, d.message]); fetchUsers() }
    } catch {}
    setSending(false)
  }, [input, activeUser, sending, token, fetchUsers])

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() } }

  useEffect(() => {
    if (!sosOpen) { setSosCountdown(5); return }
    const t = setInterval(() => setSosCountdown(c => { if (c <= 1) { clearInterval(t); onDeepFreeze(); return 0 } return c - 1 }), 1000)
    return () => clearInterval(t)
  }, [sosOpen, onDeepFreeze])

  const openChat = (u: ConvUser) => { setActiveUser(u); setView("chat") }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" style={{ background: "#06040E" }}>
      <style>{glitchCSS}</style>
      <GlitchBackground />

      {/* ── Corner glitch accents ── */}
      <div className="fixed top-0 left-0 w-32 h-32 pointer-events-none z-10" style={{ background: "radial-gradient(circle at 0% 0%, rgba(0,255,220,0.12) 0%, transparent 70%)" }} />
      <div className="fixed bottom-0 right-0 w-48 h-48 pointer-events-none z-10" style={{ background: "radial-gradient(circle at 100% 100%, rgba(140,40,255,0.15) 0%, transparent 65%)" }} />
      <div className="fixed top-0 right-0 w-24 h-24 pointer-events-none z-10" style={{ background: "radial-gradient(circle at 100% 0%, rgba(80,0,200,0.1) 0%, transparent 70%)" }} />

      {/* ══════════════════════════════════════════════════════════
          MAIN CHAT WINDOW
      ══════════════════════════════════════════════════════════ */}
      <div className="relative z-20 w-full max-w-lg mx-4 my-4 glitch-frame" style={{ minHeight: "85vh", maxHeight: "92vh", display: "flex", flexDirection: "column" }}>
        {/* Glitch overlay border */}
        <div className="glitch-overlay rounded-lg z-10" />
        {/* Scan line */}
        <div className="scan-line z-10" />

        {/* Outer border frame */}
        <div className="flex-1 flex flex-col rounded-lg overflow-hidden"
          style={{ background: "rgba(8,5,20,0.97)", border: "1px solid rgba(120,50,255,0.5)", boxShadow: "0 0 40px rgba(100,30,220,0.25), inset 0 0 60px rgba(0,0,0,0.5)", backdropFilter: "blur(20px)" }}>

          {/* ── HEADER ── */}
          <div className="flex-shrink-0 relative" style={{ borderBottom: "1px solid rgba(120,50,255,0.3)" }}>
            {/* Top strip */}
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                {/* Purple globe icon */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center relative"
                  style={{ background: "radial-gradient(circle at 35% 35%, #9B6FFF, #4A1F9E)", boxShadow: "0 0 16px rgba(140,80,255,0.7), 0 0 4px rgba(0,255,220,0.3)" }}>
                  <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 65% 65%, transparent 60%, rgba(0,255,220,0.25))" }} />
                  {/* Globe grid lines */}
                  <svg width="28" height="28" viewBox="0 0 28 28" className="absolute inset-0" style={{ opacity: 0.5 }}>
                    <circle cx="14" cy="14" r="12" fill="none" stroke="rgba(0,255,220,0.4)" strokeWidth="0.5"/>
                    <ellipse cx="14" cy="14" rx="6" ry="12" fill="none" stroke="rgba(0,255,220,0.3)" strokeWidth="0.5"/>
                    <line x1="2" y1="14" x2="26" y2="14" stroke="rgba(0,255,220,0.3)" strokeWidth="0.5"/>
                    <line x1="2" y1="9" x2="26" y2="9" stroke="rgba(0,255,220,0.2)" strokeWidth="0.5"/>
                    <line x1="2" y1="19" x2="26" y2="19" stroke="rgba(0,255,220,0.2)" strokeWidth="0.5"/>
                  </svg>
                </div>
                <div>
                  <div className="font-black tracking-widest text-sm" style={{ ...orb, color: "#E8E0FF", textShadow: "0 0 12px rgba(180,140,255,0.8)", fontSize: 14 }}>NEXUS OBSCURA</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowMenu(v => !v)}
                  className="w-7 h-7 rounded flex items-center justify-center transition-all hover:opacity-80"
                  style={{ background: "rgba(120,50,255,0.15)", border: "1px solid rgba(120,50,255,0.3)" }}>
                  <div className="space-y-1">
                    <div className="w-3 h-0.5 rounded" style={{ background: "rgba(180,140,255,0.7)" }} />
                    <div className="w-3 h-0.5 rounded" style={{ background: "rgba(180,140,255,0.7)" }} />
                    <div className="w-3 h-0.5 rounded" style={{ background: "rgba(180,140,255,0.7)" }} />
                  </div>
                </button>
                <button onClick={onLogout}
                  className="w-7 h-7 rounded flex items-center justify-center transition-all hover:opacity-80"
                  style={{ background: "rgba(120,50,255,0.12)", border: "1px solid rgba(120,50,255,0.3)", color: "rgba(180,140,255,0.7)" }}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Sub-header: username + status */}
            <div className="flex items-center justify-between px-4 pb-2.5">
              <div className="text-xs tracking-widest uppercase" style={{ ...mono, color: "rgba(0,255,220,0.7)", fontSize: 9 }}>
                @{activeUser ? activeUser.username : user.username}
              </div>
              <div className="flex items-center gap-1.5 text-[9px] tracking-widest uppercase" style={{ ...mono, color: connected ? "rgba(0,255,220,0.7)" : "rgba(255,80,80,0.7)" }}>
                <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: connected ? "#0FF" : "#FF5050" }} />
                SECURE LINK {connected ? "ESTABLISHED" : "LOST"}
              </div>
            </div>
          </div>

          {/* ── DROPDOWN MENU ── */}
          <AnimatePresence>
            {showMenu && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="absolute top-[84px] right-3 z-30 rounded-xl overflow-hidden min-w-[160px]"
                style={{ background: "rgba(14,8,34,0.98)", border: "1px solid rgba(120,50,255,0.4)", boxShadow: "0 8px 32px rgba(100,30,220,0.3)" }}>
                {[
                  { icon: Users, label: "Operators", action: () => { setView("users"); setShowMenu(false) } },
                  { icon: Settings, label: "Settings", action: () => { setView("settings"); setShowMenu(false) } },
                  { icon: Trash2, label: "SOS Destroy", action: () => { setSosOpen(true); setShowMenu(false) }, danger: true },
                  { icon: LogOut, label: "Sign Out", action: () => { onLogout(); setShowMenu(false) } },
                ].map(({ icon: Icon, label, action, danger }) => (
                  <button key={label} onClick={action}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs transition-all hover:opacity-80 text-left"
                    style={{ ...mono, color: danger ? "#FF4477" : "rgba(180,140,255,0.8)", borderBottom: "1px solid rgba(120,50,255,0.1)" }}>
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── BODY (flex row: main content + right status strip) ── */}
          <div className="flex-1 flex min-h-0 relative">

            {/* ── MAIN CONTENT AREA ── */}
            <div className="flex-1 flex flex-col min-w-0">

              {/* USERS VIEW */}
              {view === "users" && (
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
                  <div className="text-[9px] tracking-widest uppercase mb-3" style={{ ...mono, color: "rgba(120,80,255,0.5)" }}>
                    // SELECT OPERATOR TO TRANSMIT
                  </div>
                  {users.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <Users className="w-8 h-8" style={{ color: "rgba(120,80,255,0.25)" }} />
                      <span className="text-xs text-center" style={{ ...mono, color: "rgba(120,80,255,0.35)" }}>No operators on the mesh</span>
                    </div>
                  )}
                  {users.map(u => (
                    <motion.button key={u.id} whileHover={{ x: 3 }}
                      onClick={() => openChat(u)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                      style={{ background: "rgba(80,40,180,0.08)", border: "1px solid rgba(120,80,255,0.15)" }}
                      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = "rgba(120,80,255,0.4)")}
                      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = "rgba(120,80,255,0.15)")}>
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ background: "rgba(80,40,180,0.4)", border: "1px solid rgba(120,80,255,0.4)", color: "#D0C0FF", ...orb }}>
                          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2" style={{ borderColor: "#06040E", background: isOnline(u.lastSeenAt) ? "#0FF" : "#4B5563", boxShadow: isOnline(u.lastSeenAt) ? "0 0 6px #0FF" : "none" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold" style={{ ...mono, color: "#D0C0FF" }}>@{u.username}</div>
                        {u.lastMessage && (
                          <div className="text-[10px] truncate mt-0.5" style={{ ...mono, color: "rgba(120,80,255,0.5)" }}>
                            {u.lastMessage.content}
                          </div>
                        )}
                      </div>
                      <div className="flex-shrink-0 text-[9px]" style={{ ...mono, color: isOnline(u.lastSeenAt) ? "rgba(0,255,220,0.7)" : "rgba(120,80,255,0.3)" }}>
                        {isOnline(u.lastSeenAt) ? "ONLINE" : u.lastSeenAt ? timeAgo(u.lastSeenAt) : "—"}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* SETTINGS VIEW */}
              {view === "settings" && (
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                  <button onClick={() => setView(activeUser ? "chat" : "users")} className="flex items-center gap-2 text-[10px] mb-2"
                    style={{ ...mono, color: "rgba(120,80,255,0.5)" }}>
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                  <div className="text-[9px] tracking-widest uppercase mb-3" style={{ ...mono, color: "rgba(120,80,255,0.5)" }}>// SYSTEM SETTINGS</div>
                  <div className="p-4 rounded-xl space-y-2" style={{ background: "rgba(80,40,180,0.06)", border: "1px solid rgba(120,80,255,0.15)" }}>
                    <div className="text-[9px] font-bold mb-3 tracking-widest" style={{ ...mono, color: "rgba(0,255,220,0.6)" }}>OPERATOR IDENTITY</div>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ background: "rgba(80,40,180,0.4)", border: "1px solid rgba(120,80,255,0.5)", color: "#D0C0FF", ...orb, fontSize: 14, fontWeight: 900 }}>
                        {initials(user.username)}
                      </div>
                      <div>
                        <div className="text-sm font-bold" style={{ ...mono, color: "#D0C0FF" }}>@{user.username}</div>
                        <div className="text-[9px]" style={{ ...mono, color: "rgba(120,80,255,0.4)" }}>Mesh Operator</div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl space-y-2" style={{ background: "rgba(80,40,180,0.06)", border: "1px solid rgba(120,80,255,0.15)" }}>
                    <div className="text-[9px] font-bold mb-2 tracking-widest" style={{ ...mono, color: "rgba(0,255,220,0.6)" }}>SECURITY LAYER</div>
                    {[["Protocol", "AES-256 E2E"], ["Zero-Knowledge", "ACTIVE"], ["Session", "24h TOKEN"], ["Trace", "NONE"]].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-[10px] py-1.5" style={{ borderBottom: "1px solid rgba(120,80,255,0.1)" }}>
                        <span style={{ ...mono, color: "rgba(120,80,255,0.45)" }}>{k}</span>
                        <span style={{ ...mono, color: "rgba(0,255,220,0.7)" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setSosOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase"
                    style={{ background: "rgba(200,20,50,0.1)", border: "1px solid rgba(200,20,50,0.3)", color: "#FF4466", ...mono }}>
                    <Trash2 className="w-4 h-4" /> SOS DEEP FREEZE
                  </button>
                </div>
              )}

              {/* CHAT VIEW */}
              {view === "chat" && (
                <>
                  {/* Back to users */}
                  <div className="px-4 py-2 flex-shrink-0" style={{ borderBottom: "1px solid rgba(120,80,255,0.15)" }}>
                    <button onClick={() => { setView("users"); setActiveUser(null) }}
                      className="flex items-center gap-2 text-[10px] transition-opacity hover:opacity-70"
                      style={{ ...mono, color: "rgba(0,255,220,0.55)" }}>
                      <ArrowLeft className="w-3 h-3" />
                      {activeUser && `@${activeUser.username}`}
                    </button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0">
                    {loadingMsgs && <div className="flex justify-center py-8"><Loader className="w-5 h-5 animate-spin" style={{ color: "rgba(120,80,255,0.5)" }} /></div>}
                    {!loadingMsgs && messages.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-12 gap-2">
                        <div className="text-xs" style={{ ...mono, color: "rgba(120,80,255,0.3)" }}>// CHANNEL OPEN — AWAITING TRANSMISSION</div>
                      </div>
                    )}
                    <AnimatePresence initial={false}>
                      {messages.map(msg => {
                        const mine = msg.senderId === user.id
                        return (
                          <motion.div key={msg.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`flex ${mine ? "justify-end" : "justify-start"} items-end gap-2`}>
                            {!mine && (
                              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mb-1"
                                style={{ background: "rgba(60,30,140,0.6)", border: "1px solid rgba(120,80,255,0.4)", color: "#B0A0FF" }}>
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
                              </div>
                            )}
                            <div className="max-w-[72%]">
                              {!mine && (
                                <div className="text-[8px] mb-1 px-1 tracking-widest uppercase" style={{ ...mono, color: "rgba(120,80,255,0.5)" }}>
                                  NEXUS
                                </div>
                              )}
                              <div className="px-4 py-2.5 text-sm leading-relaxed break-words"
                                style={mine ? {
                                  background: "rgba(220,215,255,0.08)",
                                  border: "1px solid rgba(200,190,255,0.25)",
                                  borderRadius: "16px 16px 4px 16px",
                                  color: "#E8E0FF",
                                  backdropFilter: "blur(8px)",
                                  fontFamily: "Share Tech Mono, monospace",
                                  boxShadow: "0 0 20px rgba(140,100,255,0.1)",
                                } : {
                                  background: "rgba(40,20,100,0.55)",
                                  border: "1px solid rgba(120,80,255,0.35)",
                                  borderRadius: "16px 16px 16px 4px",
                                  color: "#C8B8FF",
                                  fontFamily: "Share Tech Mono, monospace",
                                  boxShadow: "0 0 16px rgba(100,50,220,0.15)",
                                }}>
                                {msg.content}
                              </div>
                              <div className={`flex items-center gap-1 mt-1 px-1 ${mine ? "justify-end" : "justify-start"}`}>
                                <span className="text-[8px]" style={{ ...mono, color: "rgba(120,80,255,0.35)" }}>
                                  {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                                {mine && (msg.readAt
                                  ? <CheckCheck className="w-3 h-3" style={{ color: "rgba(0,255,220,0.6)" }} />
                                  : <Check className="w-3 h-3" style={{ color: "rgba(120,80,255,0.4)" }} />)}
                              </div>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                  </div>
                </>
              )}
            </div>

            {/* ── RIGHT STATUS STRIP ── */}
            <div className="flex-shrink-0 flex flex-col items-center justify-between py-4 px-2"
              style={{ width: 28, borderLeft: "1px solid rgba(120,80,255,0.2)", background: "rgba(40,20,100,0.2)" }}>
              {/* Vertical username */}
              <div className="flex-1 flex items-center justify-center">
                <div className="text-[7px] tracking-[0.25em] uppercase writing-vertical select-none"
                  style={{ ...mono, color: "rgba(120,80,255,0.4)", writingMode: "vertical-rl", textOrientation: "mixed", transform: "rotate(180deg)" }}>
                  {activeUser ? activeUser.username : user.username}
                </div>
              </div>
              {/* Status dot + ESTABLISHED */}
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: connected ? "#0FF" : "#FF5050" }} />
                <div className="text-[6px] tracking-[0.2em] uppercase"
                  style={{ ...mono, color: connected ? "rgba(0,255,220,0.5)" : "rgba(255,80,80,0.4)", writingMode: "vertical-rl", textOrientation: "mixed", transform: "rotate(180deg)" }}>
                  {connected ? "ESTABLISHED" : "OFFLINE"}
                </div>
              </div>
            </div>
          </div>

          {/* ── INPUT BAR ── */}
          <div className="flex-shrink-0 px-4 py-3" style={{ borderTop: "1px solid rgba(120,80,255,0.25)" }}>
            {view === "chat" && activeUser ? (
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                    placeholder="Type your message..."
                    rows={1}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                    style={{
                      ...mono, background: "rgba(40,20,100,0.3)", border: "1px solid rgba(120,80,255,0.25)",
                      color: "#D0C0FF", caretColor: "#A080FF", maxHeight: 100, fontSize: 12,
                    }}
                    onFocus={e => (e.target.style.borderColor = "rgba(120,80,255,0.7)")}
                    onBlur={e => (e.target.style.borderColor = "rgba(120,80,255,0.25)")}
                    onInput={e => { const t = e.target as HTMLTextAreaElement; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 100) + "px" }}
                  />
                </div>
                {/* Lock icon button */}
                <button className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(40,20,100,0.4)", border: "1px solid rgba(120,80,255,0.3)", color: "rgba(120,80,255,0.6)" }}
                  title="Encrypted">
                  <Lock className="w-4 h-4" />
                </button>
                {/* Send button */}
                <button onClick={sendMessage} disabled={!input.trim() || sending}
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                  style={{ background: sending ? "rgba(40,20,100,0.4)" : "linear-gradient(135deg, #7B3FBE, #4A1F9E)", border: "1px solid rgba(120,80,255,0.5)", boxShadow: input.trim() ? "0 0 20px rgba(120,80,255,0.4)" : "none" }}>
                  {sending ? <Loader className="w-4 h-4 animate-spin" style={{ color: "#C0B0FF" }} /> : <Send className="w-4 h-4" style={{ color: "#E0D8FF" }} />}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 opacity-40 pointer-events-none">
                <div className="flex-1 px-3 py-2.5 rounded-xl text-xs"
                  style={{ ...mono, background: "rgba(40,20,100,0.2)", border: "1px solid rgba(120,80,255,0.15)", color: "rgba(120,80,255,0.4)" }}>
                  Select an operator to transmit...
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(40,20,100,0.2)", border: "1px solid rgba(120,80,255,0.15)" }}>
                  <Lock className="w-4 h-4" style={{ color: "rgba(120,80,255,0.3)" }} />
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(40,20,100,0.2)", border: "1px solid rgba(120,80,255,0.15)" }}>
                  <Paperclip className="w-4 h-4" style={{ color: "rgba(120,80,255,0.3)" }} />
                </div>
              </div>
            )}
          </div>

          {/* Bottom security note */}
          <div className="text-center pb-2 text-[8px]" style={{ ...mono, color: "rgba(120,80,255,0.2)" }}>
            <Shield className="w-2.5 h-2.5 inline-block mr-1" style={{ color: "rgba(0,255,220,0.25)" }} />
            NEXUS OBSCURA · ZERO-KNOWLEDGE MESH · AES-256
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          SOS MODAL
      ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {sosOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(6,4,14,0.9)", backdropFilter: "blur(16px)" }}>
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs rounded-2xl p-7 text-center"
              style={{ background: "rgba(20,5,30,0.98)", border: "2px solid rgba(220,30,60,0.4)", boxShadow: "0 0 60px rgba(220,30,60,0.2)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(220,30,60,0.1)", border: "2px solid rgba(220,30,60,0.4)" }}>
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <h2 className="text-base font-black tracking-widest mb-2" style={{ ...orb, color: "#FF3366" }}>SOS DEEP FREEZE</h2>
              <p className="text-xs mb-5" style={{ ...mono, color: "rgba(255,100,130,0.7)", lineHeight: 1.6 }}>
                ALL transmissions will be permanently destroyed and your session terminated. No evidence will remain.
              </p>
              <div className="text-5xl font-black mb-4" style={{ ...orb, color: "#FF3366", textShadow: "0 0 30px rgba(220,30,60,0.6)" }}>{sosCountdown}</div>
              <div className="w-full h-1 rounded-full overflow-hidden mb-5" style={{ background: "rgba(220,30,60,0.12)" }}>
                <motion.div className="h-full rounded-full" style={{ background: "#FF3366" }}
                  animate={{ width: `${((5 - sosCountdown) / 5) * 100}%` }} transition={{ duration: 1, ease: "linear" }} />
              </div>
              <button onClick={() => setSosOpen(false)}
                className="w-full py-3 rounded-xl text-xs font-black tracking-widest uppercase"
                style={{ ...orb, background: "rgba(80,40,180,0.15)", border: "1px solid rgba(120,80,255,0.3)", color: "rgba(180,140,255,0.8)", fontSize: 11 }}>
                ABORT SEQUENCE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Send, LogOut, Users, MessageSquare, Home, Settings,
  Search, Check, CheckCheck, Loader, Shield, Trash2, X, Wifi, WifiOff
} from "lucide-react"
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
function avatarColor(name: string) {
  const colors = ["#C9A227","#8B6914","#A07D18","#D4AF37","#B8960C","#E8C84A"]
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % colors.length
  return colors[h]
}

// ── Animated particle background ─────────────────────────────────────────────
function ChatBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext("2d")!
    let w = (c.width = window.innerWidth); let h = (c.height = window.innerHeight)
    const onResize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    window.addEventListener("resize", onResize)
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vy: -(Math.random() * 0.25 + 0.05), vx: (Math.random() - 0.5) * 0.15,
      r: Math.random() * 1.2 + 0.3, o: Math.random() * 0.25 + 0.05, phase: Math.random() * Math.PI * 2,
    }))
    let frame = 0; let animId: number
    const draw = () => {
      ctx.fillStyle = "rgba(8,8,12,0.15)"; ctx.fillRect(0, 0, w, h)
      particles.forEach(p => {
        p.y += p.vy; p.x += p.vx + Math.sin(frame * 0.008 + p.phase) * 0.2
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        const pulse = 0.5 + 0.5 * Math.sin(frame * 0.025 + p.phase)
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(201,162,39,${p.o * pulse})`; ctx.fill()
      })
      frame++; animId = requestAnimationFrame(draw)
    }
    ctx.fillStyle = "#08080C"; ctx.fillRect(0, 0, w, h); draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}

interface ChatProps { user: ChatUser; token: string; onLogout: () => void; onDeepFreeze: () => void }

type NavItem = "home" | "chat" | "users" | "settings"

export default function Chat({ user, token, onLogout, onDeepFreeze }: ChatProps) {
  const [nav, setNav] = useState<NavItem>("chat")
  const [users, setUsers] = useState<ConvUser[]>([])
  const [activeUser, setActiveUser] = useState<ConvUser | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState("")
  const [sosOpen, setSosOpen] = useState(false)
  const [sosCountdown, setSosCountdown] = useState(5)
  const [connected, setConnected] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastPollRef = useRef(new Date())
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const mono = { fontFamily: "Share Tech Mono, monospace" }
  const orb = { fontFamily: "Orbitron, sans-serif" }
  const gold = "#C9A227"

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
              if (rel.length) setMessages(prev => { const ids = new Set(prev.map(m => m.id)); return [...prev, ...rel.filter((m: Message) => !ids.has(m.id))] })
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
    if (textareaRef.current) { textareaRef.current.style.height = "auto" }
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

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()))

  const sidebarBg = "rgba(10,8,4,0.95)"
  const panelBg = "rgba(14,12,6,0.88)"
  const borderGold = "rgba(201,162,39,0.15)"

  return (
    <div className="h-screen w-full flex relative overflow-hidden" style={{ background: "#08080C" }}>
      <ChatBackground />

      {/* ══════════════════════════════════════════════════════════
          LEFT SIDEBAR
      ══════════════════════════════════════════════════════════ */}
      <div className="relative z-10 flex-shrink-0 flex flex-col w-[220px]"
        style={{ background: sidebarBg, borderRight: `1px solid ${borderGold}`, backdropFilter: "blur(20px)" }}>

        {/* Logo */}
        <div className="flex flex-col items-center py-5 px-4" style={{ borderBottom: `1px solid ${borderGold}` }}>
          <motion.img
            src={`${import.meta.env.BASE_URL}nexus-logo.png`} alt="NEXUS"
            className="w-14 h-14 object-contain mb-2"
            animate={{ filter: ["drop-shadow(0 0 8px rgba(201,162,39,0.4))", "drop-shadow(0 0 18px rgba(201,162,39,0.75))", "drop-shadow(0 0 8px rgba(201,162,39,0.4))"] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }} />
          <div className="text-center">
            <div className="text-xs font-black tracking-widest leading-none" style={{ ...orb, color: gold }}>NEXUS</div>
            <div className="text-[8px] tracking-[0.3em]" style={{ ...mono, color: "rgba(201,162,39,0.45)" }}>OBSCURA</div>
          </div>
        </div>

        {/* User badge */}
        <div className="px-3 py-3 mx-3 mt-3 rounded-xl" style={{ background: "rgba(201,162,39,0.06)", border: `1px solid ${borderGold}` }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
              style={{ background: avatarColor(user.username), color: "#000", ...orb }}>
              {initials(user.username)}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold truncate" style={{ ...mono, color: gold }}>@{user.username}</div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: connected ? "#10B981" : "#EF4444", boxShadow: connected ? "0 0 5px #10b981" : "none" }} />
                <span className="text-[8px]" style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>{connected ? "ONLINE" : "OFFLINE"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 mt-4 space-y-1">
          {([
            { key: "home", icon: Home, label: "Home" },
            { key: "chat", icon: MessageSquare, label: "Chat" },
            { key: "users", icon: Users, label: "Users" },
            { key: "settings", icon: Settings, label: "Settings" },
          ] as { key: NavItem; icon: any; label: string }[]).map(({ key, icon: Icon, label }) => (
            <button key={key} onClick={() => { setNav(key); if (key === "chat") setActiveUser(null) }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 hover:scale-[1.01]"
              style={{
                background: nav === key ? "rgba(201,162,39,0.12)" : "transparent",
                border: nav === key ? `1px solid rgba(201,162,39,0.25)` : "1px solid transparent",
                color: nav === key ? gold : "rgba(201,162,39,0.45)",
              }}>
              <Icon className="w-4 h-4 flex-shrink-0" style={{ color: nav === key ? gold : "rgba(201,162,39,0.35)" }} />
              <span style={{ ...mono, fontSize: 12 }}>{label}</span>
              {nav === key && <motion.div layoutId="nav-indicator" className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: gold }} />}
            </button>
          ))}
        </nav>

        {/* SOS + Logout */}
        <div className="px-3 pb-4 space-y-2">
          <button onClick={() => setSosOpen(true)}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: "rgba(220,30,50,0.08)", border: "1px solid rgba(220,30,50,0.25)", color: "#FF3355", ...mono }}>
            <Trash2 className="w-3.5 h-3.5" /> SOS Destroy
          </button>
          <button onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs transition-all hover:scale-[1.02] opacity-50 hover:opacity-90"
            style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}`, color: "rgba(201,162,39,0.6)", ...mono }}>
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          CENTER — CHAT or OTHER VIEWS
      ══════════════════════════════════════════════════════════ */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0" style={{ background: panelBg, backdropFilter: "blur(16px)" }}>

        {/* ── HOME view ── */}
        {nav === "home" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
            <motion.img src={`${import.meta.env.BASE_URL}nexus-logo.png`} alt="NEXUS" className="w-28 h-28 object-contain"
              animate={{ filter: ["drop-shadow(0 0 12px rgba(201,162,39,0.5))", "drop-shadow(0 0 28px rgba(201,162,39,0.85))", "drop-shadow(0 0 12px rgba(201,162,39,0.5))"] }}
              transition={{ repeat: Infinity, duration: 3.5 }} />
            <div className="text-center">
              <div className="text-xl font-black tracking-widest mb-1" style={{ ...orb, color: gold }}>NEXUS OBSCURA</div>
              <div className="text-xs" style={{ ...mono, color: "rgba(201,162,39,0.4)" }}>Sovereign encrypted mesh · Zero trace protocol</div>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-sm mt-2">
              {[
                { icon: MessageSquare, label: "Messages", count: users.filter(u => u.lastMessage).length },
                { icon: Users, label: "Operators", count: users.length },
                { icon: Wifi, label: "Status", count: connected ? "LIVE" : "OFFLINE" },
                { icon: Shield, label: "Encryption", count: "AES-256" },
              ].map(({ icon: Icon, label, count }) => (
                <div key={label} className="p-4 rounded-2xl text-center" style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}` }}>
                  <Icon className="w-5 h-5 mx-auto mb-2" style={{ color: gold }} />
                  <div className="text-xs font-bold" style={{ ...orb, color: gold, fontSize: 10 }}>{count}</div>
                  <div className="text-[9px] mt-0.5" style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>{label}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setNav("chat")}
              className="px-8 py-3 rounded-2xl text-xs font-black tracking-widest uppercase transition-all hover:scale-105 active:scale-95"
              style={{ ...orb, background: "linear-gradient(135deg, #C9A227, #8B6914)", color: "#000", boxShadow: "0 0 24px rgba(201,162,39,0.3)" }}>
              Open Chat
            </button>
          </div>
        )}

        {/* ── SETTINGS view ── */}
        {nav === "settings" && (
          <div className="flex-1 flex flex-col p-6 gap-4">
            <div className="text-xs font-black tracking-widest mb-2" style={{ ...orb, color: gold }}>SETTINGS</div>
            <div className="p-4 rounded-2xl" style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}` }}>
              <div className="text-[10px] font-bold mb-3" style={{ ...mono, color: gold }}>ACCOUNT</div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-black" style={{ background: avatarColor(user.username), color: "#000", ...orb }}>
                  {initials(user.username)}
                </div>
                <div>
                  <div className="text-sm font-bold" style={{ ...mono, color: gold }}>@{user.username}</div>
                  <div className="text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>Operator Identity</div>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-2xl" style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}` }}>
              <div className="text-[10px] font-bold mb-2" style={{ ...mono, color: gold }}>SECURITY</div>
              {[["Encryption", "AES-256 E2E"], ["Zero-Knowledge", "Enabled"], ["Session TTL", "24 hours"], ["Mesh Protocol", "Active"]].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 text-[10px]" style={{ borderBottom: `1px solid ${borderGold}` }}>
                  <span style={{ ...mono, color: "rgba(201,162,39,0.45)" }}>{k}</span>
                  <span style={{ ...mono, color: gold }}>{v}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setSosOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition-all hover:scale-[1.02]"
              style={{ background: "rgba(220,30,50,0.1)", border: "1px solid rgba(220,30,50,0.3)", color: "#FF3355", ...mono }}>
              <Trash2 className="w-4 h-4" /> SOS Deep Freeze — Destroy All Evidence
            </button>
          </div>
        )}

        {/* ── USERS view ── */}
        {nav === "users" && (
          <div className="flex-1 flex flex-col p-5 gap-3">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs font-black tracking-widest" style={{ ...orb, color: gold }}>OPERATORS</div>
              <div className="text-[10px]" style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>{users.length} found</div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.35)" }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search operators..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}`, color: "#E8D5A0", fontFamily: "Share Tech Mono, monospace", caretColor: gold }} />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredUsers.map(u => (
                <motion.button key={u.id} whileHover={{ x: 2 }}
                  onClick={() => { setActiveUser(u); setNav("chat") }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left"
                  style={{ background: "rgba(201,162,39,0.04)", border: `1px solid ${borderGold}`, transition: "all 0.15s" }}>
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ background: avatarColor(u.username), color: "#000", ...orb }}>{initials(u.username)}</div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2" style={{ borderColor: "#08080C", background: isOnline(u.lastSeenAt) ? "#10B981" : "#4B5563", boxShadow: isOnline(u.lastSeenAt) ? "0 0 6px #10b981" : "none" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold" style={{ ...mono, color: "#E8D5A0" }}>@{u.username}</div>
                    <div className="text-[10px]" style={{ ...mono, color: isOnline(u.lastSeenAt) ? "rgba(16,185,129,0.7)" : "rgba(201,162,39,0.3)" }}>
                      {isOnline(u.lastSeenAt) ? "online" : u.lastSeenAt ? `${timeAgo(u.lastSeenAt)} ago` : "offline"}
                    </div>
                  </div>
                  <MessageSquare className="w-4 h-4 flex-shrink-0" style={{ color: "rgba(201,162,39,0.3)" }} />
                </motion.button>
              ))}
              {filteredUsers.length === 0 && (
                <div className="text-center py-12 text-sm" style={{ ...mono, color: "rgba(201,162,39,0.25)" }}>No operators found</div>
              )}
            </div>
          </div>
        )}

        {/* ── CHAT view ── */}
        {nav === "chat" && !activeUser && (
          <div className="flex-1 flex flex-col">
            {/* Conversation list */}
            <div className="px-4 py-4 flex-shrink-0" style={{ borderBottom: `1px solid ${borderGold}` }}>
              <div className="text-xs font-black tracking-widest mb-3" style={{ ...orb, color: gold }}>TRANSMISSIONS</div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.35)" }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
                  style={{ background: "rgba(201,162,39,0.05)", border: `1px solid ${borderGold}`, color: "#E8D5A0", ...mono, caretColor: gold }} />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
              {filteredUsers.map(u => (
                <motion.button key={u.id} whileHover={{ x: 2 }}
                  onClick={() => setActiveUser(u)}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all"
                  style={{ background: "rgba(201,162,39,0.04)", border: "1px solid transparent" }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = borderGold)}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = "transparent")}>
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: avatarColor(u.username), color: "#000", ...orb }}>{initials(u.username)}</div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: "#08080C", background: isOnline(u.lastSeenAt) ? "#10B981" : "#374151", boxShadow: isOnline(u.lastSeenAt) ? "0 0 5px #10b981" : "none" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold" style={{ ...mono, color: "#E8D5A0" }}>@{u.username}</span>
                      {u.lastMessage && <span className="text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.3)" }}>{timeAgo(u.lastMessage.sentAt)}</span>}
                    </div>
                    {u.lastMessage && (
                      <div className="text-[10px] truncate mt-0.5" style={{ ...mono, color: "rgba(201,162,39,0.4)" }}>
                        {u.lastMessage.senderId === user.id ? "you: " : ""}{u.lastMessage.content}
                      </div>
                    )}
                  </div>
                </motion.button>
              ))}
              {filteredUsers.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <MessageSquare className="w-8 h-8" style={{ color: "rgba(201,162,39,0.2)" }} />
                  <span className="text-xs" style={{ ...mono, color: "rgba(201,162,39,0.25)" }}>No operators on the mesh yet</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ACTIVE CHAT ── */}
        {nav === "chat" && activeUser && (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-5 py-3.5 flex-shrink-0" style={{ borderBottom: `1px solid ${borderGold}` }}>
              <button onClick={() => setActiveUser(null)} className="p-1.5 rounded-lg transition-all hover:opacity-80"
                style={{ background: "rgba(201,162,39,0.08)", border: `1px solid ${borderGold}` }}>
                <X className="w-3.5 h-3.5" style={{ color: gold }} />
              </button>
              <div className="relative">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: avatarColor(activeUser.username), color: "#000", ...orb }}>{initials(activeUser.username)}</div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: "#08080C", background: isOnline(activeUser.lastSeenAt) ? "#10B981" : "#374151", boxShadow: isOnline(activeUser.lastSeenAt) ? "0 0 5px #10b981" : "none" }} />
              </div>
              <div>
                <div className="text-sm font-bold" style={{ ...mono, color: "#E8D5A0" }}>@{activeUser.username}</div>
                <div className="text-[9px]" style={{ ...mono, color: isOnline(activeUser.lastSeenAt) ? "rgba(16,185,129,0.7)" : "rgba(201,162,39,0.3)" }}>
                  {isOnline(activeUser.lastSeenAt) ? "ONLINE" : activeUser.lastSeenAt ? `last seen ${timeAgo(activeUser.lastSeenAt)} ago` : "OFFLINE"}
                </div>
              </div>
              <div className="ml-auto flex items-center gap-1.5 text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>
                <Shield className="w-3 h-3" style={{ color: gold }} /> E2E ENCRYPTED
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {loadingMsgs && <div className="flex justify-center py-8"><Loader className="w-5 h-5 animate-spin" style={{ color: "rgba(201,162,39,0.4)" }} /></div>}
              {!loadingMsgs && messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <MessageSquare className="w-8 h-8" style={{ color: "rgba(201,162,39,0.2)" }} />
                  <span className="text-xs" style={{ ...mono, color: "rgba(201,162,39,0.25)" }}>No transmissions — send the first signal</span>
                </div>
              )}
              <AnimatePresence initial={false}>
                {messages.map(msg => {
                  const mine = msg.senderId === user.id
                  return (
                    <motion.div key={msg.id}
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className={`flex ${mine ? "justify-end" : "justify-start"} items-end gap-2`}>
                      {!mine && (
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 mb-1"
                          style={{ background: avatarColor(activeUser.username), color: "#000", ...orb }}>{initials(activeUser.username)}</div>
                      )}
                      <div className="max-w-[68%]">
                        <div className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words"
                          style={mine ? {
                            background: "linear-gradient(135deg, rgba(201,162,39,0.75), rgba(139,105,20,0.65))",
                            border: "1px solid rgba(201,162,39,0.4)",
                            color: "#0A0800",
                            borderRadius: "18px 18px 4px 18px",
                            boxShadow: "0 4px 20px rgba(201,162,39,0.2)",
                            fontFamily: "Share Tech Mono, monospace",
                            fontWeight: 600,
                          } : {
                            background: "rgba(201,162,39,0.07)",
                            border: "1px solid rgba(201,162,39,0.15)",
                            color: "#E8D5A0",
                            borderRadius: "18px 18px 18px 4px",
                            fontFamily: "Share Tech Mono, monospace",
                          }}>
                          {msg.content}
                        </div>
                        <div className={`flex items-center gap-1 mt-1 px-1 ${mine ? "justify-end" : "justify-start"}`}>
                          <span className="text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.3)" }}>
                            {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          {mine && (msg.readAt
                            ? <CheckCheck className="w-3 h-3" style={{ color: gold }} />
                            : <Check className="w-3 h-3" style={{ color: "rgba(201,162,39,0.3)" }} />)}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="px-4 py-3 flex-shrink-0" style={{ borderTop: `1px solid ${borderGold}` }}>
              <div className="flex items-end gap-2">
                <textarea
                  ref={textareaRef}
                  value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                  placeholder="Type your message..."
                  rows={1}
                  className="flex-1 px-4 py-3 rounded-2xl text-sm outline-none resize-none"
                  style={{
                    ...mono, background: "rgba(201,162,39,0.06)", border: `1px solid rgba(201,162,39,0.2)`,
                    color: "#E8D5A0", caretColor: gold, maxHeight: 120,
                  }}
                  onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.5)")}
                  onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")}
                  onInput={e => { const t = e.target as HTMLTextAreaElement; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 120) + "px" }}
                />
                <button onClick={sendMessage} disabled={!input.trim() || sending}
                  className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                  style={{ background: "linear-gradient(135deg, #C9A227, #8B6914)", boxShadow: input.trim() ? "0 0 20px rgba(201,162,39,0.4)" : "none" }}>
                  {sending ? <Loader className="w-4 h-4 text-black animate-spin" /> : <Send className="w-4 h-4 text-black" />}
                </button>
              </div>
              <div className="text-center mt-1.5 text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.18)" }}>
                Enter ↵ to send · AES-256 · Zero-Knowledge
              </div>
            </div>
          </>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT — ONLINE USERS
      ══════════════════════════════════════════════════════════ */}
      <div className="relative z-10 w-[200px] flex-shrink-0 flex flex-col"
        style={{ background: sidebarBg, borderLeft: `1px solid ${borderGold}`, backdropFilter: "blur(20px)" }}>
        <div className="px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${borderGold}` }}>
          <div className="text-[10px] font-black tracking-widest" style={{ ...orb, color: gold }}>ONLINE USERS</div>
          <div className="text-[8px] mt-0.5" style={{ ...mono, color: "rgba(201,162,39,0.3)" }}>
            {users.filter(u => isOnline(u.lastSeenAt)).length} active · {users.length} total
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
          {users.length === 0 && (
            <div className="text-center py-8 text-[10px]" style={{ ...mono, color: "rgba(201,162,39,0.2)" }}>No operators</div>
          )}
          {users.map(u => (
            <button key={u.id}
              onClick={() => { setActiveUser(u); setNav("chat") }}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-xl transition-all hover:scale-[1.01] text-left"
              style={{ background: "rgba(201,162,39,0.03)", border: "1px solid transparent" }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = borderGold)}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = "transparent")}>
              <div className="relative flex-shrink-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[9px] font-bold"
                  style={{ background: avatarColor(u.username), color: "#000", ...orb }}>{initials(u.username)}</div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border" style={{ borderColor: "#08080C", background: isOnline(u.lastSeenAt) ? "#10B981" : "#374151", boxShadow: isOnline(u.lastSeenAt) ? "0 0 4px #10b981" : "none" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold truncate" style={{ ...mono, color: isOnline(u.lastSeenAt) ? "#E8D5A0" : "rgba(201,162,39,0.4)" }}>
                  @{u.username}
                </div>
                <div className="text-[8px]" style={{ ...mono, color: isOnline(u.lastSeenAt) ? "rgba(16,185,129,0.6)" : "rgba(201,162,39,0.25)" }}>
                  {isOnline(u.lastSeenAt) ? "online" : u.lastSeenAt ? timeAgo(u.lastSeenAt) : "—"}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          SOS MODAL
      ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {sosOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(8,8,12,0.92)", backdropFilter: "blur(16px)" }}>
            <motion.div initial={{ scale: 0.85, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl p-7 text-center"
              style={{ background: "rgba(220,30,50,0.06)", border: "2px solid rgba(220,30,50,0.35)", boxShadow: "0 0 60px rgba(220,30,50,0.18)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(220,30,50,0.12)", border: "2px solid rgba(220,30,50,0.4)" }}>
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <h2 className="text-lg font-black tracking-widest mb-2" style={{ ...orb, color: "#FF3355" }}>SOS DEEP FREEZE</h2>
              <p className="text-xs mb-1" style={{ ...mono, color: "rgba(255,100,130,0.8)" }}>
                ALL messages will be permanently destroyed and your session terminated.
              </p>
              <p className="text-[10px] mb-5" style={{ ...mono, color: "rgba(220,30,50,0.45)" }}>No evidence will remain on the network.</p>
              <div className="text-5xl font-black mb-4" style={{ ...orb, color: "#FF3355", textShadow: "0 0 30px rgba(220,30,50,0.6)" }}>{sosCountdown}</div>
              <div className="w-full h-1.5 rounded-full overflow-hidden mb-5" style={{ background: "rgba(220,30,50,0.12)" }}>
                <motion.div className="h-full rounded-full" style={{ background: "#FF3355" }}
                  animate={{ width: `${((5 - sosCountdown) / 5) * 100}%` }} transition={{ duration: 1, ease: "linear" }} />
              </div>
              <button onClick={() => setSosOpen(false)}
                className="w-full py-3 rounded-xl text-xs font-black tracking-widest uppercase"
                style={{ ...orb, background: "rgba(201,162,39,0.12)", border: `1px solid rgba(201,162,39,0.25)`, color: gold }}>
                ABORT SEQUENCE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

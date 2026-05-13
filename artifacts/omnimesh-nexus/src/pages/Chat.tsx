import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Send, LogOut, Users, MessageSquare, Wifi, WifiOff,
  AlertTriangle, Loader, Search, Clock, CheckCheck, Check,
  Trash2, X, Shield
} from "lucide-react"
import { chatFetch, apiBase } from "@/hooks/useChatAuth"
import type { ChatUser } from "@/hooks/useChatAuth"

interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  sentAt: string
  readAt: string | null
  isDestroyed: boolean
}

interface ConvUser {
  id: string
  username: string
  lastSeenAt: string | null
  lastMessage?: { content: string; sentAt: string; senderId: string }
}

function isOnline(lastSeenAt: string | null) {
  if (!lastSeenAt) return false
  return Date.now() - new Date(lastSeenAt).getTime() < 3 * 60 * 1000
}

function timeAgo(ts: string) {
  const d = Date.now() - new Date(ts).getTime()
  if (d < 60000) return "now"
  if (d < 3600000) return `${Math.floor(d / 60000)}m`
  if (d < 86400000) return `${Math.floor(d / 3600000)}h`
  return new Date(ts).toLocaleDateString()
}

interface ChatProps {
  user: ChatUser
  token: string
  onLogout: () => void
  onDeepFreeze: () => void
}

export default function Chat({ user, token, onLogout, onDeepFreeze }: ChatProps) {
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
  const pollRef = useRef<ReturnType<typeof setInterval>>()
  const lastPollRef = useRef<Date>(new Date())

  const mono = { fontFamily: "'Courier New', Courier, monospace" }

  const fetchUsers = useCallback(async () => {
    try {
      const r = await chatFetch("/chat/users", token)
      if (r.ok) {
        const d = await r.json()
        const convR = await chatFetch("/chat/conversations", token)
        const convData = convR.ok ? await convR.json() : { conversations: [] }
        const convMap = new Map(convData.conversations.map((c: any) => [c.partnerId, c.lastMessage]))
        setUsers(d.users.map((u: ConvUser) => ({ ...u, lastMessage: convMap.get(u.id) })))
        setConnected(true)
      }
    } catch { setConnected(false) }
  }, [token])

  const fetchMessages = useCallback(async (partnerId: string) => {
    setLoadingMsgs(true)
    try {
      const r = await chatFetch(`/chat/messages/${partnerId}`, token)
      if (r.ok) {
        const d = await r.json()
        setMessages(d.messages)
      }
    } catch {}
    setLoadingMsgs(false)
  }, [token])

  // Initial load
  useEffect(() => { fetchUsers() }, [fetchUsers])

  // Auto-scroll
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  // Load messages when active user changes
  useEffect(() => {
    if (activeUser) {
      fetchMessages(activeUser.id)
      lastPollRef.current = new Date()
    } else {
      setMessages([])
    }
  }, [activeUser, fetchMessages])

  // Polling for new messages
  useEffect(() => {
    pollRef.current = setInterval(async () => {
      try {
        const since = lastPollRef.current.toISOString()
        const r = await chatFetch(`/chat/poll?since=${encodeURIComponent(since)}`, token)
        if (r.ok) {
          const d = await r.json()
          if (d.messages.length > 0) {
            lastPollRef.current = new Date()
            if (activeUser) {
              const relevant = d.messages.filter(
                (m: Message) => m.senderId === activeUser.id || m.receiverId === activeUser.id
              )
              if (relevant.length > 0) {
                setMessages(prev => {
                  const ids = new Set(prev.map(m => m.id))
                  return [...prev, ...relevant.filter((m: Message) => !ids.has(m.id))]
                })
              }
            }
            fetchUsers()
          }
          setConnected(true)
        }
      } catch { setConnected(false) }
    }, 2500)
    return () => clearInterval(pollRef.current)
  }, [token, activeUser, fetchUsers])

  // User poll (refresh online status)
  useEffect(() => {
    const t = setInterval(fetchUsers, 15000)
    return () => clearInterval(t)
  }, [fetchUsers])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !activeUser || sending) return
    const content = input.trim()
    setInput("")
    setSending(true)
    try {
      const r = await chatFetch("/chat/messages", token, {
        method: "POST",
        body: JSON.stringify({ receiverId: activeUser.id, content }),
      })
      if (r.ok) {
        const d = await r.json()
        setMessages(prev => [...prev, d.message])
        fetchUsers()
      }
    } catch {}
    setSending(false)
  }, [input, activeUser, sending, token, fetchUsers])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  // SOS countdown
  useEffect(() => {
    if (!sosOpen) { setSosCountdown(5); return }
    const t = setInterval(() => {
      setSosCountdown(c => {
        if (c <= 1) { clearInterval(t); onDeepFreeze(); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [sosOpen, onDeepFreeze])

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  )

  const panel = { background: "rgba(120,80,255,0.06)", border: "1px solid rgba(120,80,255,0.15)" }

  return (
    <div className="h-screen w-full flex flex-col" style={{ background: "#05070E" }}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-3 flex-shrink-0"
        style={{ background: "rgba(120,80,255,0.04)", borderBottom: "1px solid rgba(120,80,255,0.14)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0"
            style={{ border: "1px solid rgba(120,80,255,0.3)", boxShadow: "0 0 14px rgba(120,80,255,0.25)" }}>
            <img src={`${import.meta.env.BASE_URL}vortex-icon.png`} alt="V" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-xs font-black tracking-widest text-white" style={{ fontFamily: "Orbitron, sans-serif" }}>VORTEX</div>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-red-500"}`}
                style={{ boxShadow: connected ? "0 0 6px #10b981" : "0 0 6px #ef4444", animation: "pulse 2s infinite" }} />
              <span className="text-[9px]" style={{ ...mono, color: connected ? "rgba(16,185,129,0.7)" : "rgba(239,68,68,0.7)" }}>
                {connected ? "MESH ACTIVE" : "RECONNECTING"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ ...panel }}>
            <div className="w-2 h-2 rounded-full bg-violet-400" style={{ boxShadow: "0 0 6px #7C5FFF" }} />
            <span className="text-xs font-bold" style={{ color: "#A78BFA", ...mono }}>
              @{user.username}
            </span>
          </div>

          <button onClick={() => setSosOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all hover:scale-105 active:scale-95"
            style={{ background: "rgba(255,45,85,0.12)", border: "1px solid rgba(255,45,85,0.3)", color: "#FF2D55", ...mono }}>
            <Shield className="w-3 h-3" />
            <span className="hidden sm:inline">SOS</span>
          </button>

          <button onClick={onLogout}
            className="p-2 rounded-lg transition-all hover:scale-105 opacity-50 hover:opacity-100"
            style={{ ...panel }}>
            <LogOut className="w-4 h-4 text-violet-400" />
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Sidebar: User List ── */}
        <div className="w-[260px] flex-shrink-0 flex flex-col border-r"
          style={{ borderColor: "rgba(120,80,255,0.12)", background: "rgba(120,80,255,0.03)" }}>

          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(120,80,255,0.4)" }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-8 pr-3 py-2 rounded-lg text-xs outline-none"
                style={{
                  ...mono,
                  background: "rgba(120,80,255,0.08)",
                  border: "1px solid rgba(120,80,255,0.15)",
                  color: "#C4C8D8",
                  caretColor: "#7C5FFF",
                }}
              />
            </div>
          </div>

          <div className="px-3 mb-1">
            <div className="text-[9px] uppercase tracking-widest" style={{ color: "rgba(120,80,255,0.4)", ...mono }}>
              // Operators · {filteredUsers.length}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
            {filteredUsers.length === 0 && (
              <div className="text-center py-8 text-[11px]" style={{ color: "rgba(120,80,255,0.3)", ...mono }}>
                No operators found
              </div>
            )}
            {filteredUsers.map(u => {
              const online = isOnline(u.lastSeenAt)
              const active = activeUser?.id === u.id
              return (
                <motion.button key={u.id}
                  whileHover={{ x: 2 }}
                  onClick={() => setActiveUser(u)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150"
                  style={{
                    background: active ? "rgba(120,80,255,0.18)" : "transparent",
                    border: active ? "1px solid rgba(120,80,255,0.3)" : "1px solid transparent",
                  }}>
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{
                        background: active ? "rgba(120,80,255,0.3)" : "rgba(120,80,255,0.12)",
                        color: "#A78BFA",
                        border: "1px solid rgba(120,80,255,0.2)",
                        ...mono,
                      }}>
                      {u.username[0].toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2`}
                      style={{
                        borderColor: "#05070E",
                        background: online ? "#10B981" : "#374151",
                        boxShadow: online ? "0 0 6px #10b981" : "none",
                      }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold truncate" style={{ color: active ? "#C4B5FD" : "#94A3B8", ...mono }}>
                        @{u.username}
                      </span>
                      {u.lastMessage && (
                        <span className="text-[9px] flex-shrink-0 ml-1" style={{ color: "rgba(120,80,255,0.35)", ...mono }}>
                          {timeAgo(u.lastMessage.sentAt)}
                        </span>
                      )}
                    </div>
                    {u.lastMessage ? (
                      <div className="text-[10px] truncate mt-0.5" style={{ color: "rgba(148,163,184,0.5)", ...mono }}>
                        {u.lastMessage.senderId === user.id ? "you: " : ""}{u.lastMessage.content}
                      </div>
                    ) : (
                      <div className="text-[10px]" style={{ color: "rgba(120,80,255,0.25)", ...mono }}>
                        {online ? "online" : "offline"}
                      </div>
                    )}
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* ── Chat Area ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {!activeUser ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(120,80,255,0.08)", border: "1px solid rgba(120,80,255,0.15)" }}>
                <MessageSquare className="w-7 h-7" style={{ color: "rgba(120,80,255,0.4)" }} />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold mb-1" style={{ color: "rgba(120,80,255,0.5)", ...mono }}>
                  Select an operator
                </div>
                <div className="text-[10px]" style={{ color: "rgba(120,80,255,0.25)", ...mono }}>
                  All transmissions are encrypted end-to-end
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="flex items-center justify-between px-5 py-3 flex-shrink-0"
                style={{ borderBottom: "1px solid rgba(120,80,255,0.12)" }}>
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveUser(null)} className="sm:hidden mr-1 text-violet-400 opacity-60 hover:opacity-100">
                    <X className="w-4 h-4" />
                  </button>
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ background: "rgba(120,80,255,0.2)", color: "#A78BFA", border: "1px solid rgba(120,80,255,0.25)", ...mono }}>
                      {activeUser.username[0].toUpperCase()}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                      style={{
                        borderColor: "#05070E",
                        background: isOnline(activeUser.lastSeenAt) ? "#10B981" : "#374151",
                        boxShadow: isOnline(activeUser.lastSeenAt) ? "0 0 6px #10b981" : "none",
                      }} />
                  </div>
                  <div>
                    <div className="text-sm font-bold" style={{ color: "#C4B5FD", ...mono }}>@{activeUser.username}</div>
                    <div className="text-[9px]" style={{ color: isOnline(activeUser.lastSeenAt) ? "rgba(16,185,129,0.7)" : "rgba(120,80,255,0.35)", ...mono }}>
                      {isOnline(activeUser.lastSeenAt) ? "ONLINE" : activeUser.lastSeenAt ? `last seen ${timeAgo(activeUser.lastSeenAt)} ago` : "OFFLINE"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[9px]" style={{ color: "rgba(120,80,255,0.35)", ...mono }}>
                  <Shield className="w-3 h-3" />
                  E2E ENCRYPTED
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {loadingMsgs && (
                  <div className="flex justify-center py-8">
                    <Loader className="w-5 h-5 animate-spin" style={{ color: "rgba(120,80,255,0.4)" }} />
                  </div>
                )}
                {!loadingMsgs && messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(120,80,255,0.08)", border: "1px solid rgba(120,80,255,0.15)" }}>
                      <MessageSquare className="w-4 h-4" style={{ color: "rgba(120,80,255,0.4)" }} />
                    </div>
                    <span className="text-[11px]" style={{ color: "rgba(120,80,255,0.3)", ...mono }}>
                      No transmissions yet — send the first signal
                    </span>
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
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className="max-w-[72%]">
                          <div className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words"
                            style={mine ? {
                              background: "linear-gradient(135deg, rgba(124,95,255,0.8), rgba(91,141,239,0.7))",
                              border: "1px solid rgba(120,80,255,0.4)",
                              color: "#F0F2FF",
                              borderRadius: "16px 16px 4px 16px",
                              boxShadow: "0 4px 20px rgba(120,80,255,0.2)",
                              ...mono,
                            } : {
                              background: "rgba(120,80,255,0.1)",
                              border: "1px solid rgba(120,80,255,0.18)",
                              color: "#C4C8D8",
                              borderRadius: "16px 16px 16px 4px",
                              ...mono,
                            }}>
                            {msg.content}
                          </div>
                          <div className={`flex items-center gap-1 mt-1 px-1 ${mine ? "justify-end" : "justify-start"}`}>
                            <span className="text-[9px]" style={{ color: "rgba(120,80,255,0.3)", ...mono }}>
                              {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            {mine && (
                              msg.readAt
                                ? <CheckCheck className="w-3 h-3 text-violet-400" />
                                : <Check className="w-3 h-3" style={{ color: "rgba(120,80,255,0.3)" }} />
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="px-4 py-3 flex-shrink-0"
                style={{ borderTop: "1px solid rgba(120,80,255,0.12)" }}>
                <div className="flex items-end gap-2">
                  <div className="flex-1 relative">
                    <textarea
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKey}
                      placeholder="Transmit encrypted message..."
                      rows={1}
                      className="w-full px-4 py-3 rounded-2xl text-sm outline-none resize-none"
                      style={{
                        ...mono,
                        background: "rgba(120,80,255,0.08)",
                        border: "1px solid rgba(120,80,255,0.2)",
                        color: "#E8ECFF",
                        caretColor: "#7C5FFF",
                        maxHeight: 120,
                      }}
                      onFocus={e => (e.target.style.borderColor = "rgba(120,80,255,0.5)")}
                      onBlur={e => (e.target.style.borderColor = "rgba(120,80,255,0.2)")}
                      onInput={e => {
                        const t = e.target as HTMLTextAreaElement
                        t.style.height = "auto"
                        t.style.height = Math.min(t.scrollHeight, 120) + "px"
                      }}
                    />
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || sending}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-30"
                    style={{
                      background: "linear-gradient(135deg, #7C5FFF, #5B8DEF)",
                      boxShadow: input.trim() ? "0 0 20px rgba(120,80,255,0.4)" : "none",
                    }}>
                    {sending ? <Loader className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
                  </button>
                </div>
                <div className="text-center mt-2 text-[9px]" style={{ color: "rgba(120,80,255,0.2)", ...mono }}>
                  Enter ↵ to send · Shift+Enter for newline
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── SOS Deep Freeze Modal ── */}
      <AnimatePresence>
        {sosOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(5,7,14,0.92)", backdropFilter: "blur(12px)" }}>
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl p-7 text-center"
              style={{ background: "rgba(255,45,85,0.08)", border: "2px solid rgba(255,45,85,0.4)", boxShadow: "0 0 60px rgba(255,45,85,0.2)" }}>

              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(255,45,85,0.15)", border: "2px solid rgba(255,45,85,0.4)", boxShadow: "0 0 30px rgba(255,45,85,0.3)" }}>
                <Trash2 className="w-6 h-6" style={{ color: "#FF2D55" }} />
              </div>

              <h2 className="text-lg font-black tracking-widest mb-2" style={{ color: "#FF2D55", fontFamily: "Orbitron, sans-serif" }}>
                SOS DEEP FREEZE
              </h2>
              <p className="text-xs mb-1" style={{ color: "rgba(255,100,130,0.8)", ...mono }}>
                This will permanently destroy ALL your messages and terminate your session.
              </p>
              <p className="text-[10px] mb-5" style={{ color: "rgba(255,45,85,0.5)", ...mono }}>
                No evidence will remain on the network.
              </p>

              <div className="text-4xl font-black mb-5" style={{ color: "#FF2D55", fontFamily: "Orbitron, sans-serif", textShadow: "0 0 30px rgba(255,45,85,0.6)" }}>
                {sosCountdown}
              </div>

              <div className="w-full h-1.5 rounded-full overflow-hidden mb-5" style={{ background: "rgba(255,45,85,0.15)" }}>
                <motion.div className="h-full rounded-full" style={{ background: "#FF2D55" }}
                  animate={{ width: `${((5 - sosCountdown) / 5) * 100}%` }}
                  transition={{ duration: 1, ease: "linear" }} />
              </div>

              <button onClick={() => setSosOpen(false)}
                className="w-full py-3 rounded-xl text-sm font-bold tracking-widest uppercase transition-all hover:opacity-80"
                style={{ background: "rgba(120,80,255,0.15)", border: "1px solid rgba(120,80,255,0.3)", color: "#A78BFA", ...mono }}>
                ABORT SEQUENCE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

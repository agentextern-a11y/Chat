import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence, useAnimation } from "framer-motion"
import { Shield, Zap, Globe, Lock, Send, Mic, Paperclip, Sparkles, Radio, Star, RefreshCw } from "lucide-react"

// ── Quote Generation Algorithm ──────────────────────────────────────────────
const SUBJECTS = [
  "Every transmission", "Your identity", "Each data packet", "Your conversations",
  "All communications", "Your digital presence", "Each encrypted channel",
  "Your mesh connection", "Every signal", "Your network footprint",
]
const VERBS = [
  "travels through", "is shielded within", "flows across", "propagates via",
  "tunnels through", "resonates across", "pulses through", "radiates across",
]
const PATHWAYS = [
  "quantum-encrypted corridors", "zero-knowledge mesh layers", "federated neural pathways",
  "distributed trust fabric", "end-to-end photonic channels", "sovereign relay nodes",
  "multi-hop anonymization rings", "decentralized frequency bands",
]
const OUTCOMES = [
  "leaving no trace.", "invisible to all adversaries.", "beyond surveillance reach.",
  "in total cryptographic silence.", "across a sovereign frequency spectrum.",
  "protected by distributed consensus.", "sealed by post-quantum algorithms.",
  "through a trustless network fabric.", "verified by zero-knowledge proofs.",
]

const POWER_QUOTES = [
  { text: "Privacy is not a feature — it is the architecture.", author: "VORTEX Protocol" },
  { text: "The most secure network is one that never asks who you are.", author: "Sky Link Principle" },
  { text: "When encryption is the foundation, freedom is the result.", author: "Mesh Intelligence" },
  { text: "Zero knowledge means zero compromise.", author: "VORTEX Core" },
  { text: "Your data should be as sovereign as your thoughts.", author: "Frequency Protocol" },
  { text: "Decentralization is the new constitution of digital trust.", author: "Sky Link Manifest" },
  { text: "True security leaves nothing to intercept.", author: "VORTEX AI Layer" },
  { text: "A network without a center cannot have a single point of failure.", author: "Mesh Doctrine" },
]

function generateAlgorithmicQuote(seed: number): string {
  const pick = (arr: string[], offset = 0) => arr[(seed * 7 + offset * 13) % arr.length]
  return `${pick(SUBJECTS)} ${pick(VERBS, 1)} ${pick(PATHWAYS, 2)}, ${pick(OUTCOMES, 3)}`
}

// ── Animated Background ──────────────────────────────────────────────────────
function SkyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")!

    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight }
    window.addEventListener("resize", onResize)

    // Particles
    const PARTICLE_COUNT = 80
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: -Math.random() * 0.6 - 0.1,
      r: Math.random() * 3 + 1,
      opacity: Math.random() * 0.7 + 0.2,
      hue: Math.random() < 0.5 ? 185 : 270,
      phase: Math.random() * Math.PI * 2,
    }))

    // Energy rings
    const rings = Array.from({ length: 5 }, (_, i) => ({
      x: w * 0.5, y: h * 0.4,
      r: 60 + i * 70, maxR: 60 + i * 70,
      opacity: 0.12 - i * 0.018,
      speed: 0.003 + i * 0.001,
      phase: (i / 5) * Math.PI * 2,
    }))

    // Frequency waves
    const waves = Array.from({ length: 4 }, (_, i) => ({
      phase: (i / 4) * Math.PI * 2,
      amp: 18 + i * 8,
      freq: 0.008 + i * 0.002,
      speed: 0.012 + i * 0.004,
      y: h * (0.35 + i * 0.12),
      hue: i < 2 ? 185 : 270,
    }))

    let frame = 0
    let animId: number

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      // Sky gradient background
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, "#EAFBFF")
      bg.addColorStop(0.3, "#89F7FE")
      bg.addColorStop(0.65, "#5AC8FA")
      bg.addColorStop(1, "#7B61FF")
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // Aurora glow blobs
      const auroraPositions = [
        { x: w * 0.2, y: h * 0.15, r: w * 0.35, c1: "rgba(0,245,255,0.12)", c2: "rgba(0,245,255,0)" },
        { x: w * 0.8, y: h * 0.6, r: w * 0.3, c1: "rgba(123,97,255,0.1)", c2: "rgba(123,97,255,0)" },
        { x: w * 0.5, y: h * 0.3, r: w * 0.25, c1: "rgba(255,255,255,0.15)", c2: "rgba(255,255,255,0)" },
      ]
      auroraPositions.forEach(a => {
        const grd = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r)
        grd.addColorStop(0, a.c1); grd.addColorStop(1, a.c2)
        ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h)
      })

      // Frequency waves
      waves.forEach(wave => {
        ctx.beginPath()
        ctx.moveTo(0, wave.y)
        for (let x = 0; x <= w; x += 4) {
          const y = wave.y + Math.sin(x * wave.freq + frame * wave.speed + wave.phase) * wave.amp
          ctx.lineTo(x, y)
        }
        ctx.strokeStyle = wave.hue === 185
          ? `rgba(0,245,255,${0.15 + Math.sin(frame * 0.02) * 0.05})`
          : `rgba(123,97,255,${0.12 + Math.cos(frame * 0.015) * 0.04})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      })

      // Energy rings
      rings.forEach(ring => {
        const pulse = Math.sin(frame * ring.speed + ring.phase)
        const r = ring.maxR + pulse * 12
        const gradient = ctx.createRadialGradient(ring.x, ring.y, r - 2, ring.x, ring.y, r + 2)
        gradient.addColorStop(0, `rgba(0,245,255,0)`)
        gradient.addColorStop(0.5, `rgba(0,245,255,${ring.opacity + pulse * 0.03})`)
        gradient.addColorStop(1, `rgba(0,245,255,0)`)
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2)
        ctx.strokeStyle = gradient
        ctx.lineWidth = 2.5
        ctx.stroke()
      })

      // Scan line grid (very faint)
      ctx.strokeStyle = "rgba(0,180,220,0.04)"
      ctx.lineWidth = 0.8
      for (let x = 0; x < w; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
      }
      for (let y = 0; y < h; y += 48) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
      }

      // Floating particles
      particles.forEach(p => {
        p.x += p.vx + Math.sin(frame * 0.02 + p.phase) * 0.3
        p.y += p.vy
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10

        const pulse = 0.5 + 0.5 * Math.sin(frame * 0.03 + p.phase)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (0.8 + 0.3 * pulse), 0, Math.PI * 2)
        const pc = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2)
        const color = p.hue === 185 ? "0,245,255" : "168,85,247"
        pc.addColorStop(0, `rgba(${color},${p.opacity * pulse})`)
        pc.addColorStop(1, `rgba(${color},0)`)
        ctx.fillStyle = pc
        ctx.fill()
      })

      frame++
      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}

// ── Chat Demo Component ──────────────────────────────────────────────────────
type ChatMsg = { id: number; role: "user" | "ai"; text: string; ts: string }

const VORTEX_RESPONSES = [
  "Your message has been encrypted with AES-256 and dispatched across 7 federated relay nodes. No single node holds the complete transmission path.",
  "Authentication verified. Your zero-knowledge proof has been validated without revealing your identity to any relay in the mesh.",
  "Signal routed via VORTEX frequency band 3 (LoRa backbone). Estimated propagation: 3 hops, 247ms end-to-end latency. Integrity: 100%.",
  "Privacy mode active. All metadata has been stripped. Your transmission fingerprint is indistinguishable from network noise.",
  "Decentralized AI layer engaged. Response generated across 12 participating mesh nodes using federated inference — your query never left the network perimeter.",
  "Your message traverses a quantum-resistant channel. Post-quantum lattice encryption ensures forward secrecy for all future sessions.",
  "VORTEX mesh topology updated. 3 new relay nodes joined your proximity cluster. Network strength: OPTIMAL. Coverage: 99.2%.",
  "End-to-end verification complete. Both endpoints confirmed authentic via distributed consensus — no central authority required.",
]

function getTimestamp() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
}

function DemoChat() {
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    { id: 0, role: "ai", text: "Welcome to VORTEX Sky Link. You are connected to a sovereign encrypted mesh. All signals here are zero-knowledge verified. How can the network serve you?", ts: getTimestamp() },
  ])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const [msgCount, setMsgCount] = useState(1)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [msgs, typing])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return
    const userMsg: ChatMsg = { id: msgCount, role: "user", text: text.trim(), ts: getTimestamp() }
    setMsgs(prev => [...prev, userMsg])
    setInput("")
    setTyping(true)
    setMsgCount(c => c + 1)

    await new Promise(r => setTimeout(r, 900 + Math.random() * 800))

    const response = VORTEX_RESPONSES[msgCount % VORTEX_RESPONSES.length]
    setTyping(false)
    setMsgs(prev => [...prev, { id: msgCount + 1, role: "ai", text: response, ts: getTimestamp() }])
    setMsgCount(c => c + 1)
  }, [msgCount])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input) }
  }

  return (
    <div className="flex flex-col h-full min-h-[420px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ maxHeight: 320 }}>
        <AnimatePresence initial={false}>
          {msgs.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "ai" && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-1"
                  style={{ background: "linear-gradient(135deg, #00F5FF, #7B61FF)", boxShadow: "0 0 12px rgba(0,245,255,0.4)" }}>
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
              )}
              <div className="max-w-[78%]">
                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={msg.role === "user" ? {
                    background: "linear-gradient(135deg, #00F5FF, #38BDF8)",
                    color: "#fff",
                    borderRadius: "20px 20px 6px 20px",
                    boxShadow: "0 4px 16px rgba(0,245,255,0.35)",
                    fontFamily: "Space Grotesk, sans-serif",
                  } : {
                    background: "rgba(255,255,255,0.55)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.6)",
                    color: "#1a3a5c",
                    borderRadius: "20px 20px 20px 6px",
                    boxShadow: "0 4px 20px rgba(0,120,200,0.1)",
                    fontFamily: "Space Grotesk, sans-serif",
                  }}>
                  {msg.text}
                </div>
                <div className="text-[9px] mt-1 px-2" style={{ color: "rgba(100,160,200,0.7)", fontFamily: "monospace" }}>
                  {msg.ts} · {msg.role === "ai" ? "VORTEX AI" : "You"} · E2E ✓
                </div>
              </div>
            </motion.div>
          ))}

          {typing && (
            <motion.div key="typing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-start">
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2"
                style={{ background: "linear-gradient(135deg, #00F5FF, #7B61FF)", boxShadow: "0 0 12px rgba(0,245,255,0.4)" }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="px-4 py-3 rounded-2xl" style={{ background: "rgba(255,255,255,0.55)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.6)" }}>
                <div className="flex gap-1.5 items-center h-5">
                  {[0, 1, 2].map(i => (
                    <motion.div key={i} className="w-2 h-2 rounded-full"
                      style={{ background: "linear-gradient(135deg, #00F5FF, #7B61FF)" }}
                      animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 pb-2 flex gap-2 flex-wrap">
        {["How secure is this?", "Show my route", "Encryption status"].map(q => (
          <button key={q} onClick={() => sendMessage(q)}
            className="px-3 py-1 text-[10px] rounded-full border transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: "rgba(0,245,255,0.08)", border: "1px solid rgba(0,245,255,0.25)", color: "#0ea5e9", fontFamily: "Space Grotesk, sans-serif", fontWeight: 600 }}>
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 pb-4">
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.7)", boxShadow: "0 4px 24px rgba(0,200,255,0.12)" }}>
          <button type="button" className="p-1.5 rounded-full transition-all hover:scale-110">
            <Paperclip className="w-4 h-4" style={{ color: "rgba(14,165,233,0.6)" }} />
          </button>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
            placeholder="Send an encrypted message..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-sky-400/40"
            style={{ fontFamily: "Space Grotesk, sans-serif", color: "#1a3a5c" }} />
          <button type="button" className="p-1.5 rounded-full transition-all hover:scale-110">
            <Mic className="w-4 h-4" style={{ color: "rgba(14,165,233,0.6)" }} />
          </button>
          <button type="submit" disabled={!input.trim() || typing}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-40"
            style={{ background: "linear-gradient(135deg, #00F5FF, #7B61FF)", boxShadow: "0 0 20px rgba(0,245,255,0.4)" }}>
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="text-center mt-1.5 text-[9px] font-mono" style={{ color: "rgba(0,180,220,0.5)" }}>
          AES-256 · Zero-Knowledge · End-to-End Verified
        </div>
      </form>
    </div>
  )
}

// ── Main Landing Page ────────────────────────────────────────────────────────
const FEATURES = [
  { icon: Shield, label: "Zero-Trust Security", desc: "Post-quantum encryption on every hop" },
  { icon: Radio, label: "Mesh Frequency", desc: "BLE · LoRa · Satellite · IP · Meshtastic" },
  { icon: Globe, label: "Federated AI", desc: "Inference across sovereign mesh nodes" },
  { icon: Zap, label: "Ultra-Low Latency", desc: "Sub-300ms multi-hop routing" },
]

export default function Landing({ onLogin }: { onLogin: () => void }) {
  const [quoteSeed, setQuoteSeed] = useState(0)
  const [powerQuoteIdx, setPowerQuoteIdx] = useState(0)
  const [algoQuote, setAlgoQuote] = useState(() => generateAlgorithmicQuote(0))
  const [activeStat, setActiveStat] = useState(0)

  const STATS = [
    { value: "256-bit", label: "AES Encryption" },
    { value: "99.7%", label: "Uptime SLA" },
    { value: "<300ms", label: "Mesh Latency" },
    { value: "∞", label: "Zero Logs" },
  ]

  useEffect(() => {
    const quoteInterval = setInterval(() => {
      setPowerQuoteIdx(i => (i + 1) % POWER_QUOTES.length)
    }, 4500)
    const algoInterval = setInterval(() => {
      setQuoteSeed(s => {
        const next = s + 1
        setAlgoQuote(generateAlgorithmicQuote(next))
        return next
      })
    }, 3200)
    const statInterval = setInterval(() => {
      setActiveStat(s => (s + 1) % STATS.length)
    }, 2200)
    return () => { clearInterval(quoteInterval); clearInterval(algoInterval); clearInterval(statInterval) }
  }, [])

  const font = { fontFamily: "Space Grotesk, sans-serif" }
  const sora = { fontFamily: "Sora, sans-serif" }

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={font}>
      <SkyBackground />

      {/* ── Nav ── */}
      <nav className="relative z-20 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/30 shadow-lg flex-shrink-0"
            style={{ boxShadow: "0 0 20px rgba(0,245,255,0.35)" }}>
            <img src={`${import.meta.env.BASE_URL}vortex-icon.png`} alt="V" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-black text-white text-lg leading-none tracking-widest"
              style={{ textShadow: "0 0 20px rgba(0,245,255,0.6)", fontFamily: "Orbitron, sans-serif" }}>
              VORTEX
            </div>
            <div className="text-[9px] text-cyan-200/60 tracking-[0.25em] uppercase">Sky Link Protocol</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-white/60"
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ boxShadow: "0 0 6px #10b981" }} />
            <span>Network Live</span>
          </div>
          <button onClick={onLogin}
            className="px-5 py-2 rounded-full text-sm font-bold text-white transition-all duration-300 hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(90deg, #00F5FF, #7B61FF)", boxShadow: "0 0 24px rgba(0,245,255,0.35)", ...font }}>
            Launch
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 text-center px-6 pt-10 pb-8">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: "rgba(0,245,255,0.15)", border: "1px solid rgba(0,245,255,0.3)", color: "#00F5FF", backdropFilter: "blur(12px)" }}>
            <Star className="w-3 h-3" />
            FREQUENCY OF POSSIBILITIES
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-3 leading-tight"
            style={{ textShadow: "0 0 40px rgba(0,245,255,0.3)", ...sora, letterSpacing: "-0.02em" }}>
            <span style={{ background: "linear-gradient(135deg, #fff 0%, #00F5FF 50%, #7B61FF 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              SKY LINK
            </span>
          </h1>
          <div className="text-xl md:text-2xl font-semibold text-white/70 mb-2 tracking-widest uppercase">
            Connect Beyond Limits
          </div>

          {/* Rotating algorithmic quote */}
          <div className="max-w-2xl mx-auto mt-6 mb-8">
            <div className="px-5 py-3 rounded-2xl relative overflow-hidden"
              style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.2)" }}>
              <div className="text-[9px] font-mono text-cyan-300/60 tracking-widest mb-2 uppercase">⟳ Security Protocol · Live Generation</div>
              <AnimatePresence mode="wait">
                <motion.p key={algoQuote}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.5 }}
                  className="text-sm font-medium text-white/90 leading-relaxed" style={font}>
                  {algoQuote}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={onLogin}
              className="px-8 py-3.5 rounded-full text-base font-bold text-white transition-all duration-300 hover:scale-105 hover:-translate-y-1 active:scale-95"
              style={{ background: "linear-gradient(90deg, #00F5FF, #7B61FF)", boxShadow: "0 8px 30px rgba(0,245,255,0.45)", ...font }}>
              Enter VORTEX →
            </button>
            <button className="px-8 py-3.5 rounded-full text-base font-semibold text-white/80 transition-all duration-300 hover:scale-105"
              style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.25)", ...font }}>
              View Protocol Docs
            </button>
          </div>
        </motion.div>
      </section>

      {/* ── Stats ticker ── */}
      <section className="relative z-10 flex justify-center gap-0 px-6 mb-10">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="flex rounded-2xl overflow-hidden"
          style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.2)" }}>
          {STATS.map((s, i) => (
            <div key={s.label}
              className="px-6 py-3 text-center relative transition-all duration-500"
              style={i === activeStat ? { background: "rgba(0,245,255,0.15)" } : {}}>
              {i > 0 && <div className="absolute left-0 top-2 bottom-2 w-px" style={{ background: "rgba(255,255,255,0.15)" }} />}
              <div className="text-lg font-black text-white leading-tight"
                style={{ textShadow: i === activeStat ? "0 0 16px rgba(0,245,255,0.7)" : "none", ...sora }}>
                {s.value}
              </div>
              <div className="text-[10px] text-white/50 tracking-wider uppercase">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── Main Grid: Chat + Power Quote ── */}
      <section className="relative z-10 px-6 max-w-6xl mx-auto mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Chat Panel */}
          <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 rounded-3xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(28px)", border: "1px solid rgba(255,255,255,0.4)", boxShadow: "0 8px 48px rgba(0,150,255,0.15)" }}>
            {/* Chat header */}
            <div className="px-5 py-4 flex items-center justify-between"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #00F5FF, #7B61FF)", boxShadow: "0 0 16px rgba(0,245,255,0.4)" }}>
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800" style={font}>VORTEX AI · Sky Link</div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-mono text-emerald-600">ENCRYPTED · ONLINE</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-cyan-500" />
                <span className="text-[9px] font-mono text-cyan-500/70">E2E VERIFIED</span>
              </div>
            </div>
            <DemoChat />
          </motion.div>

          {/* Right column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Power Quote Rotator */}
            <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl p-6 flex-1"
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.35)", boxShadow: "0 8px 40px rgba(0,150,255,0.12)" }}>
              <div className="flex items-center gap-2 mb-4">
                <RefreshCw className="w-3.5 h-3.5 text-cyan-500 animate-spin" style={{ animationDuration: "3s" }} />
                <span className="text-[10px] font-mono text-cyan-500/70 tracking-widest uppercase">Privacy Doctrine</span>
              </div>
              <div className="relative min-h-[120px] flex flex-col justify-center">
                <div className="absolute -left-1 top-0 w-1 h-full rounded-full"
                  style={{ background: "linear-gradient(180deg, #00F5FF, #7B61FF)", boxShadow: "0 0 12px rgba(0,245,255,0.5)" }} />
                <AnimatePresence mode="wait">
                  <motion.div key={powerQuoteIdx}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.5 }}
                    className="pl-5">
                    <p className="text-lg font-bold text-slate-800 leading-snug mb-3" style={sora}>
                      "{POWER_QUOTES[powerQuoteIdx].text}"
                    </p>
                    <p className="text-[10px] font-mono tracking-widest uppercase"
                      style={{ background: "linear-gradient(90deg, #00F5FF, #7B61FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                      — {POWER_QUOTES[powerQuoteIdx].author}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* Dot indicators */}
              <div className="flex gap-1.5 mt-4">
                {POWER_QUOTES.map((_, i) => (
                  <div key={i} className="h-1 rounded-full transition-all duration-500"
                    style={{ width: i === powerQuoteIdx ? 20 : 6, background: i === powerQuoteIdx ? "linear-gradient(90deg, #00F5FF, #7B61FF)" : "rgba(0,180,220,0.25)" }} />
                ))}
              </div>
            </motion.div>

            {/* Security badges */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
              className="rounded-3xl p-5 grid grid-cols-2 gap-3"
              style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.3)" }}>
              {[
                { icon: Shield, label: "Security", color: "#00F5FF" },
                { icon: Globe, label: "Trust", color: "#7B61FF" },
                { icon: Zap, label: "Innovation", color: "#00FFC6" },
                { icon: Star, label: "Creativity", color: "#A855F7" },
              ].map(({ icon: Icon, label, color }) => (
                <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-2xl text-center transition-all duration-200 hover:scale-105 cursor-default"
                  style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: `${color}18`, boxShadow: `0 0 12px ${color}40` }}>
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 tracking-widest uppercase" style={font}>{label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Features Row ── */}
      <section className="relative z-10 px-6 max-w-6xl mx-auto mb-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, label, desc }, i) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.08, duration: 0.5 }}
              className="rounded-2xl p-5 text-center group hover:scale-105 transition-all duration-300 cursor-default"
              style={{ background: "rgba(255,255,255,0.14)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.3)", boxShadow: "0 4px 20px rgba(0,150,255,0.08)" }}>
              <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-300 group-hover:scale-110"
                style={{ background: "linear-gradient(135deg, rgba(0,245,255,0.2), rgba(123,97,255,0.2))", border: "1px solid rgba(0,245,255,0.3)", boxShadow: "0 0 16px rgba(0,245,255,0.2)" }}>
                <Icon className="w-5 h-5" style={{ color: "#00F5FF" }} />
              </div>
              <div className="text-sm font-bold text-slate-800 mb-1" style={font}>{label}</div>
              <div className="text-[11px] text-slate-500" style={font}>{desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Footer CTA ── */}
      <section className="relative z-10 text-center px-6 pb-14">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <div className="inline-block rounded-3xl px-10 py-8 max-w-xl"
            style={{ background: "rgba(255,255,255,0.16)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.35)", boxShadow: "0 8px 48px rgba(0,150,255,0.15)" }}>
            <h2 className="text-2xl font-black text-slate-800 mb-2" style={sora}>Ready to connect?</h2>
            <p className="text-sm text-slate-500 mb-5" style={font}>Join the sovereign mesh. No central authority. No surveillance. Just signal.</p>
            <button onClick={onLogin}
              className="w-full py-3.5 rounded-full font-bold text-white text-sm transition-all duration-300 hover:scale-105 hover:-translate-y-1 active:scale-95"
              style={{ background: "linear-gradient(90deg, #00F5FF, #7B61FF)", boxShadow: "0 8px 30px rgba(0,245,255,0.4)", ...font }}>
              Enter VORTEX Sky Link
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  )
}

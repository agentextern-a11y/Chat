import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Lock, User, Terminal, AlertCircle, Loader } from "lucide-react"

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, password: string) => Promise<void>
}

function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext("2d")!
    let w = (c.width = window.innerWidth)
    let h = (c.height = window.innerHeight)
    const onResize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    window.addEventListener("resize", onResize)

    const cols = Math.floor(w / 20)
    const drops = Array.from({ length: cols }, () => Math.random() * -50)
    const chars = "VORTEX01アイウエオカキクケコサシスセソタチツテト$%#@!&*^<>"

    let animId: number
    const draw = () => {
      ctx.fillStyle = "rgba(5,7,14,0.08)"
      ctx.fillRect(0, 0, w, h)
      ctx.font = "13px monospace"
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)]
        const x = i * 20
        const bright = Math.random() > 0.95
        ctx.fillStyle = bright ? "rgba(120,80,255,0.9)" : "rgba(80,50,200,0.18)"
        ctx.fillText(ch, x, y * 20)
        if (y * 20 > h && Math.random() > 0.975) drops[i] = 0
        drops[i] += 0.5
      })
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}

export default function Login({ onLogin, onRegister }: LoginProps) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [bootSeq, setBootSeq] = useState(true)
  const [bootLines, setBootLines] = useState<string[]>([])

  const BOOT = [
    "VORTEX OS v4.2.1 — Initializing...",
    "Loading quantum encryption modules... OK",
    "Establishing mesh relay handshake... OK",
    "Zero-knowledge proof engine... READY",
    "Sovereign network link... ESTABLISHED",
    "Identity vault... LOCKED",
    "— Awaiting operator credentials —",
  ]

  useEffect(() => {
    let i = 0
    const t = setInterval(() => {
      setBootLines(prev => [...prev, BOOT[i]])
      i++
      if (i >= BOOT.length) { clearInterval(t); setTimeout(() => setBootSeq(false), 600) }
    }, 280)
    return () => clearInterval(t)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!username.trim() || !password) return

    if (mode === "register") {
      if (password !== confirm) { setError("Passwords do not match"); return }
      if (password.length < 6) { setError("Password must be at least 6 characters"); return }
    }

    setLoading(true)
    try {
      if (mode === "login") {
        await onLogin(username.trim(), password)
      } else {
        await onRegister(username.trim(), password)
      }
    } catch (err: any) {
      setError(err.message ?? "Connection failed")
    } finally {
      setLoading(false)
    }
  }

  const mono = { fontFamily: "'Courier New', Courier, monospace" }
  const panel = {
    background: "rgba(120,80,255,0.06)",
    border: "1px solid rgba(120,80,255,0.22)",
    backdropFilter: "blur(24px)",
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: "#05070E" }}>
      <MatrixRain />

      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <div className="w-[600px] h-[600px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(120,80,255,0.1) 0%, transparent 70%)" }} />
      </div>

      <AnimatePresence mode="wait">
        {bootSeq ? (
          <motion.div key="boot"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="relative z-10 w-full max-w-lg px-8 py-6 rounded-2xl"
            style={{ ...panel, ...mono }}>
            <div className="text-[11px] space-y-1">
              {bootLines.map((line, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  className={i === bootLines.length - 1 && i === BOOT.length - 1
                    ? "text-violet-300 font-bold mt-2" : "text-violet-400/60"}>
                  {i < bootLines.length - 1 || i < BOOT.length - 1 ? `> ${line}` : line}
                </motion.div>
              ))}
              <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}
                className="inline-block w-2 h-4 ml-1 align-middle"
                style={{ background: "#7C5FFF" }} />
            </div>
          </motion.div>
        ) : (
          <motion.div key="form"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md mx-4">

            {/* Logo */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 mx-auto"
                style={{ background: "rgba(120,80,255,0.15)", border: "1px solid rgba(120,80,255,0.35)", boxShadow: "0 0 40px rgba(120,80,255,0.25)" }}>
                <img src={`${import.meta.env.BASE_URL}vortex-icon.png`} alt="V" className="w-10 h-10 object-contain" />
              </div>
              <h1 className="text-2xl font-black tracking-widest text-white mb-1"
                style={{ fontFamily: "Orbitron, sans-serif", textShadow: "0 0 24px rgba(120,80,255,0.6)" }}>
                VORTEX
              </h1>
              <p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "rgba(120,80,255,0.7)", ...mono }}>
                Secure Mesh Protocol
              </p>
            </div>

            {/* Card */}
            <div className="rounded-2xl overflow-hidden" style={panel}>
              {/* Tab switcher */}
              <div className="flex border-b" style={{ borderColor: "rgba(120,80,255,0.2)" }}>
                {(["login", "register"] as const).map(tab => (
                  <button key={tab} onClick={() => { setMode(tab); setError("") }}
                    className="flex-1 py-3.5 text-xs font-bold tracking-widest uppercase transition-all duration-200"
                    style={{
                      ...mono,
                      color: mode === tab ? "#7C5FFF" : "rgba(150,130,200,0.4)",
                      background: mode === tab ? "rgba(120,80,255,0.12)" : "transparent",
                      borderBottom: mode === tab ? "2px solid #7C5FFF" : "2px solid transparent",
                    }}>
                    {tab === "login" ? "[ CONNECT ]" : "[ REGISTER ]"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="p-7 space-y-4">
                {/* Username */}
                <div>
                  <label className="text-[9px] font-bold tracking-widest uppercase mb-2 block"
                    style={{ color: "rgba(120,80,255,0.6)", ...mono }}>
                    // Operator Identity
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(120,80,255,0.5)" }} />
                    <input
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="username"
                      autoComplete="username"
                      spellCheck={false}
                      className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        ...mono,
                        background: "rgba(120,80,255,0.08)",
                        border: "1px solid rgba(120,80,255,0.2)",
                        color: "#E8ECFF",
                        caretColor: "#7C5FFF",
                      }}
                      onFocus={e => (e.target.style.borderColor = "rgba(120,80,255,0.6)")}
                      onBlur={e => (e.target.style.borderColor = "rgba(120,80,255,0.2)")}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="text-[9px] font-bold tracking-widest uppercase mb-2 block"
                    style={{ color: "rgba(120,80,255,0.6)", ...mono }}>
                    // Access Key
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(120,80,255,0.5)" }} />
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      className="w-full pl-9 pr-10 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        ...mono,
                        background: "rgba(120,80,255,0.08)",
                        border: "1px solid rgba(120,80,255,0.2)",
                        color: "#E8ECFF",
                        caretColor: "#7C5FFF",
                      }}
                      onFocus={e => (e.target.style.borderColor = "rgba(120,80,255,0.6)")}
                      onBlur={e => (e.target.style.borderColor = "rgba(120,80,255,0.2)")}
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity">
                      {showPw ? <EyeOff className="w-3.5 h-3.5 text-violet-400" /> : <Eye className="w-3.5 h-3.5 text-violet-400" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (register only) */}
                <AnimatePresence>
                  {mode === "register" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      <label className="text-[9px] font-bold tracking-widest uppercase mb-2 block"
                        style={{ color: "rgba(120,80,255,0.6)", ...mono }}>
                        // Confirm Key
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(120,80,255,0.5)" }} />
                        <input
                          type={showPw ? "text" : "password"}
                          value={confirm}
                          onChange={e => setConfirm(e.target.value)}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                          style={{
                            ...mono,
                            background: "rgba(120,80,255,0.08)",
                            border: "1px solid rgba(120,80,255,0.2)",
                            color: "#E8ECFF",
                            caretColor: "#7C5FFF",
                          }}
                          onFocus={e => (e.target.style.borderColor = "rgba(120,80,255,0.6)")}
                          onBlur={e => (e.target.style.borderColor = "rgba(120,80,255,0.2)")}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs"
                      style={{ background: "rgba(255,45,85,0.1)", border: "1px solid rgba(255,45,85,0.25)", color: "#FF5577", ...mono }}>
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button type="submit" disabled={loading || !username.trim() || !password}
                  className="w-full py-3.5 rounded-xl text-sm font-bold tracking-widest uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{
                    ...mono,
                    background: loading ? "rgba(120,80,255,0.3)" : "linear-gradient(135deg, #7C5FFF, #5B8DEF)",
                    boxShadow: loading ? "none" : "0 0 30px rgba(120,80,255,0.35)",
                    color: "#fff",
                  }}>
                  {loading ? (
                    <><Loader className="w-4 h-4 animate-spin" /> Processing...</>
                  ) : (
                    <><Terminal className="w-4 h-4" />
                      {mode === "login" ? "Connect to Mesh" : "Create Identity"}</>
                  )}
                </button>

                {/* Disclaimer */}
                <p className="text-center text-[9px]" style={{ color: "rgba(120,80,255,0.35)", ...mono }}>
                  No email. No phone. Zero knowledge required.
                </p>
              </form>
            </div>

            {/* Footer */}
            <div className="text-center mt-5 text-[9px]" style={{ color: "rgba(120,80,255,0.25)", ...mono }}>
              VORTEX MESH PROTOCOL · AES-256 · ZERO LOGS
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Lock, User, AlertCircle, Loader, Copy, CheckCheck, KeyRound, ArrowLeft } from "lucide-react"

interface LoginProps {
  onLogin: (username: string, password: string, recoveryCode?: string) => Promise<void>
  onRegister: (username: string, password: string) => Promise<{ recoveryCode: string }>
}

// ── Animated Gold Circuit Background ────────────────────────────────────────
function CircuitBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext("2d")!
    let w = (c.width = window.innerWidth)
    let h = (c.height = window.innerHeight)
    const onResize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight }
    window.addEventListener("resize", onResize)

    // Circuit nodes
    type Node = { x: number; y: number; r: number; pulse: number; speed: number }
    const nodes: Node[] = Array.from({ length: 28 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 3 + 1.5,
      pulse: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
    }))

    // Particles drifting upward
    type Particle = { x: number; y: number; vy: number; opacity: number; r: number; phase: number }
    const particles: Particle[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vy: -(Math.random() * 0.4 + 0.1),
      opacity: Math.random() * 0.5 + 0.15,
      r: Math.random() * 1.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
    }))

    let frame = 0
    let animId: number
    const gold = (a: number) => `rgba(201,162,39,${a})`

    const draw = () => {
      ctx.fillStyle = "rgba(8,8,12,0.18)"
      ctx.fillRect(0, 0, w, h)

      // Subtle hex grid
      const gridSize = 60
      ctx.strokeStyle = gold(0.04)
      ctx.lineWidth = 0.5
      for (let x = 0; x < w + gridSize; x += gridSize) {
        for (let y = 0; y < h + gridSize; y += gridSize * 0.866) {
          const offset = (Math.floor(y / (gridSize * 0.866)) % 2) * (gridSize / 2)
          ctx.beginPath()
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i
            const px = x + offset + Math.cos(angle) * gridSize * 0.4
            const py = y + Math.sin(angle) * gridSize * 0.4
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.stroke()
        }
      }

      // Circuit traces between nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x
          const dy = nodes[j].y - nodes[i].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 200) {
            const alpha = (1 - dist / 200) * 0.22
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            // L-shaped circuit trace
            ctx.lineTo(nodes[i].x, nodes[j].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.strokeStyle = gold(alpha)
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }

      // Node dots
      nodes.forEach(n => {
        n.pulse += n.speed
        const glow = 0.5 + 0.5 * Math.sin(n.pulse)
        const rOuter = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4)
        rOuter.addColorStop(0, gold(glow * 0.5))
        rOuter.addColorStop(1, gold(0))
        ctx.fillStyle = rOuter
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r * 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fillStyle = gold(0.8 + glow * 0.2)
        ctx.fill()
      })

      // Drifting particles
      particles.forEach(p => {
        p.y += p.vy
        p.x += Math.sin(frame * 0.01 + p.phase) * 0.3
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
        const pulse = 0.6 + 0.4 * Math.sin(frame * 0.02 + p.phase)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = gold(p.opacity * pulse)
        ctx.fill()
      })

      frame++
      animId = requestAnimationFrame(draw)
    }
    // Initial fill
    ctx.fillStyle = "#08080C"
    ctx.fillRect(0, 0, w, h)
    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
}

// ── Recovery Code Display ────────────────────────────────────────────────────
function RecoveryCodeScreen({ code, onContinue }: { code: string; onContinue: () => void }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md mx-4 relative z-10">
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,10,6,0.92)", border: "1px solid rgba(201,162,39,0.35)", backdropFilter: "blur(24px)", boxShadow: "0 0 60px rgba(201,162,39,0.12)" }}>
        <div className="px-7 pt-7 pb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(201,162,39,0.15)", border: "1px solid rgba(201,162,39,0.4)" }}>
              <KeyRound className="w-5 h-5" style={{ color: "#C9A227" }} />
            </div>
            <div>
              <h2 className="font-black tracking-widest text-sm" style={{ color: "#C9A227", fontFamily: "Orbitron, sans-serif" }}>FREQUENCY RECOVERY CODE</h2>
              <p className="text-[10px]" style={{ color: "rgba(201,162,39,0.5)", fontFamily: "Share Tech Mono, monospace" }}>Save this — it cannot be shown again</p>
            </div>
          </div>

          <div className="p-4 rounded-xl mb-4 select-all text-center" style={{ background: "rgba(201,162,39,0.07)", border: "1px solid rgba(201,162,39,0.25)" }}>
            <div className="text-xl font-black tracking-[0.15em]" style={{ color: "#E8C84A", fontFamily: "Share Tech Mono, monospace", letterSpacing: "0.2em" }}>
              {code}
            </div>
          </div>

          <div className="text-xs space-y-1 mb-5 pl-1" style={{ color: "rgba(201,162,39,0.55)", fontFamily: "Share Tech Mono, monospace" }}>
            <div>⚠ Write this down in a safe place</div>
            <div>⚠ Use it to recover your account if you forget your password</div>
            <div>⚠ It will never be shown again</div>
          </div>

          <div className="flex gap-3">
            <button onClick={copy}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.3)", color: "#C9A227", fontFamily: "Orbitron, sans-serif", fontSize: 11 }}>
              {copied ? <><CheckCheck className="w-4 h-4" /> COPIED</> : <><Copy className="w-4 h-4" /> COPY CODE</>}
            </button>
            <button onClick={onContinue}
              className="flex-1 py-3 rounded-xl text-sm font-bold tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg, #C9A227, #8B6914)", color: "#000", fontFamily: "Orbitron, sans-serif", fontSize: 11, boxShadow: "0 0 24px rgba(201,162,39,0.3)" }}>
              ENTER NEXUS
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ── Main Login Component ─────────────────────────────────────────────────────
type Screen = "home" | "register" | "login" | "recover"

export default function Login({ onLogin, onRegister }: LoginProps) {
  const [screen, setScreen] = useState<Screen>("home")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [recoveryCode, setRecoveryCode] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [newRecoveryCode, setNewRecoveryCode] = useState("")
  const [logoReady, setLogoReady] = useState(false)

  useEffect(() => { setTimeout(() => setLogoReady(true), 400) }, [])

  const reset = (s: Screen) => { setScreen(s); setError(""); setUsername(""); setPassword(""); setRecoveryCode("") }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setError("")
    if (!username.trim() || !password) return
    if (password.length < 6) { setError("Password must be at least 6 characters"); return }
    setLoading(true)
    try {
      const { recoveryCode: rc } = await onRegister(username.trim(), password)
      setNewRecoveryCode(rc)
      setScreen("home") // will show recovery screen next
    } catch (err: any) { setError(err.message ?? "Registration failed") }
    finally { setLoading(false) }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError("")
    if (!username.trim() || (!password && !recoveryCode.trim())) return
    setLoading(true)
    try {
      await onLogin(username.trim(), password, recoveryCode.trim() || undefined)
    } catch (err: any) { setError(err.message ?? "Connection failed") }
    finally { setLoading(false) }
  }

  const mono = { fontFamily: "Share Tech Mono, monospace" }
  const orb = { fontFamily: "Orbitron, sans-serif" }
  const goldBorder = { border: "1px solid rgba(201,162,39,0.25)" }
  const panel = { background: "rgba(12,10,6,0.92)", backdropFilter: "blur(24px)", boxShadow: "0 0 60px rgba(201,162,39,0.1)" }
  const inputStyle = {
    ...mono, background: "rgba(201,162,39,0.05)", border: "1px solid rgba(201,162,39,0.2)",
    color: "#E8D5A0", caretColor: "#C9A227",
  }

  // Show recovery code screen after registration
  if (newRecoveryCode) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden" style={{ background: "#08080C" }}>
        <CircuitBackground />
        <RecoveryCodeScreen code={newRecoveryCode} onContinue={() => setNewRecoveryCode("")} />
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden" style={{ background: "#08080C" }}>
      <CircuitBackground />

      {/* Central glow */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0">
        <div className="w-[700px] h-[500px] rounded-full" style={{ background: "radial-gradient(ellipse, rgba(201,162,39,0.07) 0%, transparent 65%)" }} />
      </div>

      <div className="relative z-10 flex flex-col items-center w-full px-4">

        {/* ── Animated NEXUS OBSCURA Logo ── */}
        <AnimatePresence>
          {logoReady && (
            <motion.div
              initial={{ opacity: 0, y: -40, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8 flex flex-col items-center">
              <motion.div
                animate={{ filter: ["drop-shadow(0 0 12px rgba(201,162,39,0.5))", "drop-shadow(0 0 28px rgba(201,162,39,0.9))", "drop-shadow(0 0 12px rgba(201,162,39,0.5))"] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="w-40 h-40 mb-3">
                <img src={`${import.meta.env.BASE_URL}nexus-logo.png`} alt="NEXUS OBSCURA" className="w-full h-full object-contain" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Screens ── */}
        <AnimatePresence mode="wait">

          {/* HOME — choose register or login */}
          {screen === "home" && (
            <motion.div key="home"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-sm">
              <div className="text-center mb-7">
                <div className="text-[10px] tracking-[0.4em] uppercase mb-1" style={{ ...mono, color: "rgba(201,162,39,0.45)" }}>
                  SECURE MESH PROTOCOL
                </div>
                <div className="text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.25)" }}>
                  no email · no phone · zero trace
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={() => reset("register")}
                  className="w-full py-4 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{ ...orb, background: "linear-gradient(135deg, #C9A227 0%, #8B6914 100%)", color: "#000", boxShadow: "0 8px 32px rgba(201,162,39,0.35)", fontSize: 12 }}>
                  Create Identity
                </button>
                <button onClick={() => reset("login")}
                  className="w-full py-4 rounded-2xl text-sm font-black tracking-widest uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  style={{ ...orb, ...panel, ...goldBorder, color: "#C9A227", fontSize: 12 }}>
                  Enter Nexus
                </button>
              </div>
              <div className="text-center mt-5">
                <button onClick={() => reset("recover")} className="text-[10px] underline underline-offset-2 transition-opacity hover:opacity-80"
                  style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>
                  Recover lost account
                </button>
              </div>
            </motion.div>
          )}

          {/* REGISTER */}
          {screen === "register" && (
            <motion.div key="register"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-sm">
              <div className="rounded-2xl overflow-hidden" style={{ ...panel, ...goldBorder }}>
                <div className="px-3 pt-3">
                  <button onClick={() => reset("home")} className="flex items-center gap-1.5 text-[10px] px-2 py-1.5 rounded-lg transition-all hover:opacity-80"
                    style={{ ...mono, color: "rgba(201,162,39,0.5)", background: "rgba(201,162,39,0.06)" }}>
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                </div>
                <form onSubmit={handleRegister} className="px-6 pt-3 pb-6 space-y-4">
                  <div className="text-center mb-2">
                    <div className="text-xs font-black tracking-widest" style={{ ...orb, color: "#C9A227" }}>CREATE IDENTITY</div>
                    <div className="text-[10px] mt-1" style={{ ...mono, color: "rgba(201,162,39,0.4)" }}>Choose your operator name + access key</div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Operator Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input value={username} onChange={e => setUsername(e.target.value)} placeholder="your_name"
                        spellCheck={false} autoComplete="username"
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Access Key</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                        placeholder="min 6 characters" autoComplete="new-password"
                        className="w-full pl-9 pr-10 py-3 rounded-xl text-sm outline-none"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                      <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-90">
                        {showPw ? <EyeOff className="w-3.5 h-3.5" style={{ color: "#C9A227" }} /> : <Eye className="w-3.5 h-3.5" style={{ color: "#C9A227" }} />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs"
                        style={{ background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,60,60,0.2)", color: "#FF6666", ...mono }}>
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button type="submit" disabled={loading || !username.trim() || !password}
                    className="w-full py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
                    style={{ ...orb, background: "linear-gradient(135deg, #C9A227, #8B6914)", color: "#000", boxShadow: "0 0 24px rgba(201,162,39,0.25)" }}>
                    {loading ? <><Loader className="w-4 h-4 animate-spin" /> Creating...</> : "Generate Identity"}
                  </button>

                  <p className="text-center text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.25)" }}>
                    A frequency recovery code will be generated — save it
                  </p>
                </form>
              </div>
            </motion.div>
          )}

          {/* LOGIN */}
          {screen === "login" && (
            <motion.div key="login"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-sm">
              <div className="rounded-2xl overflow-hidden" style={{ ...panel, ...goldBorder }}>
                <div className="px-3 pt-3">
                  <button onClick={() => reset("home")} className="flex items-center gap-1.5 text-[10px] px-2 py-1.5 rounded-lg transition-all hover:opacity-80"
                    style={{ ...mono, color: "rgba(201,162,39,0.5)", background: "rgba(201,162,39,0.06)" }}>
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                </div>
                <form onSubmit={handleLogin} className="px-6 pt-3 pb-6 space-y-4">
                  <div className="text-center mb-2">
                    <div className="text-xs font-black tracking-widest" style={{ ...orb, color: "#C9A227" }}>ENTER NEXUS</div>
                    <div className="text-[10px] mt-1" style={{ ...mono, color: "rgba(201,162,39,0.4)" }}>Identify yourself to the mesh</div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Operator Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input value={username} onChange={e => setUsername(e.target.value)} placeholder="your_name"
                        spellCheck={false} autoComplete="username"
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Access Key</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                        placeholder="password" autoComplete="current-password"
                        className="w-full pl-9 pr-10 py-3 rounded-xl text-sm outline-none"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                      <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-90">
                        {showPw ? <EyeOff className="w-3.5 h-3.5" style={{ color: "#C9A227" }} /> : <Eye className="w-3.5 h-3.5" style={{ color: "#C9A227" }} />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs"
                        style={{ background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,60,60,0.2)", color: "#FF6666", ...mono }}>
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button type="submit" disabled={loading || !username.trim() || (!password && !recoveryCode.trim())}
                    className="w-full py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
                    style={{ ...orb, background: "linear-gradient(135deg, #C9A227, #8B6914)", color: "#000", boxShadow: "0 0 24px rgba(201,162,39,0.25)" }}>
                    {loading ? <><Loader className="w-4 h-4 animate-spin" /> Connecting...</> : "Connect to Mesh"}
                  </button>

                  <button type="button" onClick={() => reset("recover")} className="w-full text-center text-[10px] underline underline-offset-2 transition-opacity hover:opacity-80"
                    style={{ ...mono, color: "rgba(201,162,39,0.35)" }}>
                    Use frequency recovery code instead
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* RECOVER */}
          {screen === "recover" && (
            <motion.div key="recover"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-sm">
              <div className="rounded-2xl overflow-hidden" style={{ ...panel, ...goldBorder }}>
                <div className="px-3 pt-3">
                  <button onClick={() => reset("home")} className="flex items-center gap-1.5 text-[10px] px-2 py-1.5 rounded-lg transition-all hover:opacity-80"
                    style={{ ...mono, color: "rgba(201,162,39,0.5)", background: "rgba(201,162,39,0.06)" }}>
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                </div>
                <form onSubmit={handleLogin} className="px-6 pt-3 pb-6 space-y-4">
                  <div className="text-center mb-2">
                    <div className="text-xs font-black tracking-widest" style={{ ...orb, color: "#C9A227" }}>FREQUENCY RECOVERY</div>
                    <div className="text-[10px] mt-1" style={{ ...mono, color: "rgba(201,162,39,0.4)" }}>Use your saved recovery code</div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Operator Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input value={username} onChange={e => setUsername(e.target.value)} placeholder="your_name"
                        spellCheck={false}
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase tracking-widest mb-1.5 block" style={{ ...mono, color: "rgba(201,162,39,0.5)" }}>// Frequency Recovery Code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "rgba(201,162,39,0.4)" }} />
                      <input value={recoveryCode} onChange={e => setRecoveryCode(e.target.value.toUpperCase())}
                        placeholder="FREQ-XXXX-XXXX-XXXX-XXXX"
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none tracking-widest"
                        style={{ ...inputStyle, letterSpacing: "0.12em" }}
                        onFocus={e => (e.target.style.borderColor = "rgba(201,162,39,0.6)")}
                        onBlur={e => (e.target.style.borderColor = "rgba(201,162,39,0.2)")} />
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs"
                        style={{ background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,60,60,0.2)", color: "#FF6666", ...mono }}>
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button type="submit" disabled={loading || !username.trim() || !recoveryCode.trim()}
                    className="w-full py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
                    style={{ ...orb, background: "linear-gradient(135deg, #C9A227, #8B6914)", color: "#000", boxShadow: "0 0 24px rgba(201,162,39,0.25)" }}>
                    {loading ? <><Loader className="w-4 h-4 animate-spin" /> Recovering...</> : "Recover Access"}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Footer */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          className="mt-8 text-center text-[9px]" style={{ ...mono, color: "rgba(201,162,39,0.18)" }}>
          NEXUS OBSCURA · ZERO TRACE · SOVEREIGN MESH
        </motion.div>
      </div>
    </div>
  )
}

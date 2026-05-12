import { Link, useLocation } from "wouter"
import { Activity, Network, Cpu, BrainCircuit, ListEnd, LogOut, User, Zap, Radio } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { useAuth } from "@workspace/replit-auth-web"

const NAV_ITEMS = [
  { href: "/", label: "Command", icon: Activity, desc: "Core dashboard" },
  { href: "/nodes", label: "Node Matrix", icon: Network, desc: "Mesh registry" },
  { href: "/bridges", label: "Relay Grid", icon: Cpu, desc: "Bridge monitor" },
  { href: "/ai-router", label: "Neural Router", icon: BrainCircuit, desc: "AI transport" },
  { href: "/federated", label: "Swarm Intel", icon: Radio, desc: "Federated learning" },
  { href: "/messages", label: "Signal Log", icon: ListEnd, desc: "Routing ledger" },
]

function VortexLogoV({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vgradNav" x1="10" y1="15" x2="90" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#00d4ff" stopOpacity="1" />
          <stop offset="100%" stopColor="#0088cc" stopOpacity="1" />
        </linearGradient>
        <filter id="vglowNav">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polygon points="10,18 50,82 90,18 78,18 50,62 22,18" fill="url(#vgradNav)" filter="url(#vglowNav)" />
    </svg>
  )
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation()
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen w-full">
      <aside className="w-60 border-r border-primary/15 bg-card/60 backdrop-blur-2xl flex-shrink-0 sticky top-0 h-screen overflow-y-auto flex flex-col circuit-bg">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
        </div>

        <div className="relative p-5 pb-4">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-primary/30 shadow-[0_0_16px_hsl(196_100%_55%/0.3)] flex-shrink-0 group-hover:shadow-[0_0_24px_hsl(196_100%_55%/0.5)] transition-all duration-300">
                <img src={`${import.meta.env.BASE_URL}vortex-icon.png`} alt="V" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="font-display font-black text-lg text-primary tracking-[0.15em] glow-text leading-none">VORTEX</div>
                <div className="text-[8px] font-mono text-muted-foreground/50 tracking-widest mt-0.5">MESH COMMAND</div>
              </div>
            </div>
          </Link>
        </div>

        <div className="px-3 mb-2">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </div>

        <nav className="px-2 py-2 space-y-0.5 flex-1 relative">
          <div className="px-3 mb-2 text-[9px] font-display text-muted-foreground/50 tracking-[0.3em] uppercase">Navigation</div>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-all duration-200 relative group",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-primary/5"
                )}>
                  {isActive && (
                    <motion.div
                      layoutId="vortex-nav-bg"
                      className="absolute inset-0 rounded-md"
                      style={{
                        background: 'linear-gradient(90deg, hsl(196 100% 55% / 0.12), hsl(196 100% 55% / 0.04))',
                        borderLeft: '2px solid hsl(196 100% 55%)',
                        boxShadow: 'inset 0 0 20px hsl(196 100% 55% / 0.05)',
                      }}
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <item.icon className={cn("w-4 h-4 flex-shrink-0 relative z-10 transition-all duration-200", isActive ? "text-primary" : "group-hover:text-primary/60")} />
                  <div className="relative z-10 flex-1 min-w-0">
                    <div className={cn("text-sm font-semibold leading-tight", isActive ? "text-primary" : "")}>{item.label}</div>
                  </div>
                  {isActive && (
                    <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-primary" style={{ boxShadow: '0 0 8px hsl(196 100% 55%)' }} />
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        <div className="p-3 space-y-2 relative">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent mb-3" />

          {user && (
            <div className="p-3 rounded-lg border border-primary/15 bg-primary/5">
              <div className="flex items-center gap-2.5 mb-2.5">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="avatar" className="w-8 h-8 rounded-full border border-primary/30 flex-shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-foreground truncate">{user.firstName || user.email || "Operator"}</div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" style={{ boxShadow: '0 0 6px #10b981' }} />
                    <span className="text-[9px] font-mono text-emerald-400/80">AUTHENTICATED</span>
                  </div>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 text-[10px] font-display text-muted-foreground/60 hover:text-rose-400 transition-colors py-1.5 px-2 rounded border border-transparent hover:border-rose-500/20 hover:bg-rose-500/5"
              >
                <LogOut className="w-3 h-3" />
                SIGN OUT
              </button>
            </div>
          )}

          <div className="p-3 rounded-lg border border-primary/10 bg-background/30">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-display text-muted-foreground/50 tracking-widest">SYS STATUS</span>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                <span className="text-[9px] font-mono text-emerald-400/70">ONLINE</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-primary/50" />
              <span className="text-[9px] font-mono text-muted-foreground/40">v1.0.0 · VORTEX LIVE</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden min-h-screen">
        <div className="p-8 pb-12 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

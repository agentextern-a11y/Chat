import { Link, useLocation } from "wouter"
import { Activity, Network, Cpu, BrainCircuit, ListEnd, LogOut, User, Wifi } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { useAuth } from "@workspace/replit-auth-web"

const NAV_ITEMS = [
  { href: "/", label: "Nexus Core", icon: Activity },
  { href: "/nodes", label: "Mesh Nodes", icon: Network },
  { href: "/bridges", label: "Bridge Monitor", icon: Cpu },
  { href: "/ai-router", label: "AI Router", icon: BrainCircuit },
  { href: "/federated", label: "Federated Learning", icon: BrainCircuit },
  { href: "/messages", label: "Routing Log", icon: ListEnd },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation()
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen w-full relative">
      <div 
        className="fixed inset-0 z-[-1] opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/cyber-grid-bg.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      <aside className="w-64 border-r border-primary/20 bg-background/95 backdrop-blur-xl flex-shrink-0 sticky top-0 h-screen overflow-y-auto flex flex-col">
        <div className="p-6">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-8 h-8 rounded-md bg-primary/20 border border-primary flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(0,243,255,0.5)] transition-all">
                <Wifi className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display font-bold text-xl text-primary tracking-wider glow-text">
                NEXUS
              </span>
            </div>
          </Link>
        </div>

        <nav className="px-4 py-2 space-y-1 flex-1">
          <div className="px-2 mb-3 text-xs font-display text-muted-foreground tracking-widest uppercase">System Control</div>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-all duration-300 relative group",
                    isActive 
                      ? "bg-primary/15 text-primary shadow-[inset_2px_0_0_0_rgba(0,243,255,1)]" 
                      : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "group-hover:text-primary/70")} />
                  <span className="font-medium text-sm">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="active-nav-glow"
                      className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(0,243,255,1)]"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </div>
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 space-y-3">
          {user && (
            <div className="p-3 cyber-panel bg-primary/5 border-primary/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="avatar" className="w-7 h-7 rounded-full border border-primary/40" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-foreground truncate">
                    {user.firstName || user.email || "Operator"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Authenticated</div>
                </div>
              </div>
              <button 
                onClick={logout}
                className="w-full flex items-center gap-2 text-xs text-muted-foreground hover:text-destructive transition-colors py-1 px-2 rounded hover:bg-destructive/10"
              >
                <LogOut className="w-3 h-3" />
                Sign out
              </button>
            </div>
          )}

          <div className="p-3 cyber-panel bg-primary/5 border-primary/20 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-display text-muted-foreground">SYSTEM STATUS</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></div>
            </div>
            <div className="text-sm font-semibold text-primary">OPTIMAL</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">v.0.9.4.alpha — Live</div>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-8 pb-12 overflow-x-hidden min-h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

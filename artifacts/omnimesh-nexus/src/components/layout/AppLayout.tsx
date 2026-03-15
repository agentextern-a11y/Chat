import { Link, useLocation } from "wouter"
import { Activity, Network, Cpu, BrainCircuit, ListEnd, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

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

  return (
    <div className="flex min-h-screen w-full relative">
      {/* Background image overlay */}
      <div 
        className="fixed inset-0 z-[-1] opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/cyber-grid-bg.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-primary/20 bg-background/95 backdrop-blur-xl flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="p-6">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-8 h-8 rounded-md bg-primary/20 border border-primary flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(0,243,255,0.5)] transition-all">
                <Network className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display font-bold text-xl text-primary tracking-wider glow-text">
                NEXUS
              </span>
            </div>
          </Link>
        </div>

        <nav className="px-4 py-6 space-y-2">
          <div className="px-2 mb-4 text-xs font-display text-muted-foreground tracking-widest uppercase">System Control</div>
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
                  <span className="font-medium">{item.label}</span>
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
        
        <div className="absolute bottom-6 left-6 right-6">
          <div className="p-4 cyber-panel bg-primary/5 border-primary/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-display text-muted-foreground">SYSTEM STATUS</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></div>
            </div>
            <div className="text-sm font-semibold text-primary">OPTIMAL</div>
            <div className="text-xs text-muted-foreground mt-1">v.0.9.4.alpha</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 pb-12 overflow-x-hidden min-h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

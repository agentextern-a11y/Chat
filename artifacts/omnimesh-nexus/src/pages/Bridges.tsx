import { useBridges } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Cpu, Repeat, ShieldAlert, Split, Activity } from "lucide-react"
import { motion } from "framer-motion"

const STATUS_CONFIG = {
  online: { label: "ONLINE", color: "#10b981" },
  degraded: { label: "DEGRADED", color: "#f59e0b" },
  offline: { label: "OFFLINE", color: "#f43f5e" },
} as const

export default function Bridges() {
  const { data: bridges, isLoading } = useBridges()

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-black text-foreground tracking-wider">RELAY GRID</h1>
            <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">VORTEX</div>
          </div>
          <p className="text-muted-foreground text-sm">Cross-layer translation and relay node status</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-display text-[10px] tracking-widest border-primary/30 text-primary/60">{bridges?.length || 0} RELAYS</Badge>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
            <p className="text-xs font-display text-muted-foreground/50 tracking-widest animate-pulse">SYNCING RELAY TELEMETRY...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {bridges?.map((bridge, i) => {
            const sc = STATUS_CONFIG[bridge.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.offline
            const efficiencyRate = bridge.messagesRouted > 0 ? ((bridge.messagesRouted - bridge.deduplicated) / bridge.messagesRouted * 100) : 0
            return (
              <motion.div
                key={bridge.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="vortex-stat-card p-5 h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-accent/10 border border-accent/20">
                        <Cpu className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <div className="font-display font-bold text-sm text-foreground tracking-wide">{bridge.name}</div>
                        <div className="text-[9px] font-mono text-muted-foreground/40 mt-0.5">{bridge.bridgeId}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: sc.color, boxShadow: `0 0 8px ${sc.color}` }} />
                      <span className="text-[9px] font-display tracking-widest" style={{ color: sc.color }}>{sc.label}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-background/40 p-3 rounded-lg border border-primary/10 text-center">
                      <div className="text-xl font-black text-primary glow-text">{bridge.accessNodesCount}</div>
                      <div className="text-[9px] font-display text-muted-foreground/50 tracking-widest mt-0.5">ACCESS LINKS</div>
                    </div>
                    <div className="bg-background/40 p-3 rounded-lg border border-primary/10 text-center">
                      <div className="text-xl font-black text-accent glow-text-accent">{bridge.backboneNodesCount}</div>
                      <div className="text-[9px] font-display text-muted-foreground/50 tracking-widest mt-0.5">BACKBONE LINKS</div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground/60">
                        <Repeat className="w-3 h-3 text-primary/50" /> Routed
                      </span>
                      <span className="font-mono text-sm font-bold text-foreground">{bridge.messagesRouted.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground/60">
                        <ShieldAlert className="w-3 h-3 text-amber-400/50" /> Deduplicated
                      </span>
                      <span className="font-mono text-sm text-amber-400">{bridge.deduplicated.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground/60">
                        <Split className="w-3 h-3 text-accent/50" /> AI Decisions
                      </span>
                      <span className="font-mono text-sm font-bold text-accent glow-text-accent">{bridge.aiDecisions.toLocaleString()}</span>
                    </div>
                    <div className="pt-2 border-t border-primary/10">
                      <div className="flex justify-between items-center text-[10px] font-display text-muted-foreground/40 tracking-widest mb-1">
                        <span>EFFICIENCY</span>
                        <span className="text-primary/60">{efficiencyRate.toFixed(1)}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-background/60 overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${efficiencyRate}%`, boxShadow: '0 0 8px hsl(196 100% 55% / 0.6)' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
          {bridges?.length === 0 && (
            <div className="col-span-full vortex-panel text-center py-16 text-muted-foreground/40 font-display text-xs tracking-widest">
              NO RELAY NODES DETECTED IN THE SECTOR
            </div>
          )}
        </div>
      )}
    </div>
  )
}

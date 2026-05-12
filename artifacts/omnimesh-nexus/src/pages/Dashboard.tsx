import { useNetworkStats, useMessages } from "@/hooks/use-omnimesh"
import { TopologyMap } from "@/components/dashboard/TopologyMap"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatLatency } from "@/lib/utils"
import { Activity, Server, Radio, Zap, ArrowRightLeft, Network, ListEnd, Shield } from "lucide-react"
import { motion } from "framer-motion"

function StatCard({ icon: Icon, iconColor, label, value, sub, delay = 0 }: {
  icon: any; iconColor: string; label: string; value: React.ReactNode; sub?: React.ReactNode; delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="vortex-stat-card p-5 flex items-center gap-4">
        <div className={`p-3 rounded-xl flex-shrink-0`} style={{ background: `${iconColor}18`, border: `1px solid ${iconColor}30` }}>
          <Icon className="w-5 h-5" style={{ color: iconColor }} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-display text-muted-foreground uppercase tracking-widest mb-0.5">{label}</p>
          <div className="text-2xl font-black text-foreground leading-none">{value}</div>
          {sub && <div className="mt-1">{sub}</div>}
        </div>
      </div>
    </motion.div>
  )
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useNetworkStats()
  const { data: messages, isLoading: msgsLoading } = useMessages(5)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-black text-primary glow-text tracking-wider">VORTEX</h1>
            <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">COMMAND</div>
          </div>
          <p className="text-muted-foreground text-sm">Real-time mesh topology and global network metrics</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
          <span className="text-xs font-display text-emerald-400 tracking-widest">LIVE</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard delay={0.05} icon={Server} iconColor="hsl(196 100% 55%)" label="Active Nodes"
          value={<span className="glow-text text-primary">{statsLoading ? "—" : stats?.onlineNodes}<span className="text-base font-normal text-muted-foreground"> / {stats?.totalNodes}</span></span>}
        />
        <StatCard delay={0.10} icon={Activity} iconColor="#10b981" label="Success Rate"
          value={<span className="text-emerald-400">{statsLoading ? "—" : `${((stats?.successRate || 0) * 100).toFixed(1)}%`}</span>}
        />
        <StatCard delay={0.15} icon={Zap} iconColor="hsl(260 100% 68%)" label="Avg Latency"
          value={<span className="glow-text-accent text-accent">{statsLoading ? "—" : formatLatency(stats?.avgLatencyMs || 0)}</span>}
        />
        <StatCard delay={0.20} icon={ArrowRightLeft} iconColor="#60a5fa" label="Avg Hops"
          value={<span className="text-blue-400">{statsLoading ? "—" : (stats?.avgHops || 0).toFixed(1)}</span>}
        />
        <StatCard delay={0.25} icon={Radio} iconColor="#fb923c" label="Transports"
          value={
            <div className="flex gap-1 mt-1 flex-wrap">
              {statsLoading ? "—" : stats?.activeTransports.slice(0,3).map(t => (
                <Badge key={t} variant="outline" className="text-[9px] py-0 px-1.5 border-orange-500/30 text-orange-400 font-display">{t.toUpperCase()}</Badge>
              ))}
              {(stats?.activeTransports.length || 0) > 3 && <span className="text-xs text-muted-foreground">+{(stats?.activeTransports.length || 0) - 3}</span>}
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 min-h-[500px]">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 vortex-panel flex flex-col"
        >
          <div className="flex items-center justify-between p-5 pb-4">
            <div className="flex items-center gap-2.5">
              <Network className="w-5 h-5 text-primary" />
              <span className="font-display font-bold text-sm tracking-wider">LIVE TOPOLOGY</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground/50">
              <Shield className="w-3 h-3" />
              ENCRYPTED MESH
            </div>
          </div>
          <div className="flex-1 mx-5 mb-5 border border-primary/15 rounded-lg overflow-hidden" style={{ background: 'hsl(220 50% 3%)', boxShadow: 'inset 0 0 30px hsl(220 50% 1% / 0.8)' }}>
            <TopologyMap />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="vortex-panel flex flex-col"
        >
          <div className="flex items-center gap-2.5 p-5 pb-4">
            <ListEnd className="w-5 h-5 text-primary" />
            <span className="font-display font-bold text-sm tracking-wider">RECENT SIGNALS</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2.5">
            {msgsLoading ? (
              <div className="text-center text-muted-foreground/50 py-8 animate-pulse font-display text-xs tracking-widest">INTERCEPTING...</div>
            ) : messages?.slice(0, 5).map((msg) => (
              <div key={msg.id} className="p-3 border border-border/30 rounded-md bg-background/40 hover:bg-primary/5 hover:border-primary/20 transition-all duration-200">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground min-w-0">
                    <span className="truncate max-w-[60px]" title={msg.fromNodeId}>{msg.fromNodeId}</span>
                    <ArrowRightLeft className="w-2.5 h-2.5 text-primary/40 flex-shrink-0" />
                    <span className="truncate max-w-[60px]" title={msg.toNodeId}>{msg.toNodeId}</span>
                  </div>
                  <Badge variant={msg.success ? "success" : "destructive"} className="text-[9px] px-1.5 py-0 font-display">
                    {msg.success ? "OK" : "DROP"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display uppercase text-primary glow-text tracking-wider">{msg.transport}</span>
                  <span className="text-[10px] text-muted-foreground/50 font-mono">{msg.hops}h · {formatLatency(msg.latencyMs)}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

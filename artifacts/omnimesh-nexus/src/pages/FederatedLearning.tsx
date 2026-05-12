import { useFederatedMetrics } from "@/hooks/use-omnimesh"
import { Badge } from "@/components/ui/badge"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { BrainCircuit, Users, Shield, Database, Activity, TrendingUp } from "lucide-react"
import { motion } from "framer-motion"

export default function FederatedLearning() {
  const { data: metrics, isLoading } = useFederatedMetrics()

  const chartData = metrics?.roundHistory.map(r => ({
    round: `R${r.round}`,
    accuracy: parseFloat((r.accuracy * 100).toFixed(2)),
    loss: parseFloat(r.loss.toFixed(4)),
    participants: r.participants
  })) || []

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-display text-muted-foreground/50 tracking-widest animate-pulse">SYNCHRONIZING GLOBAL WEIGHTS...</p>
        </div>
      </div>
    )
  }

  const progressPct = metrics ? (metrics.currentRound / metrics.totalRounds) * 100 : 0

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-black text-foreground tracking-wider">SWARM INTEL</h1>
            <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">VORTEX FL</div>
          </div>
          <p className="text-muted-foreground text-sm">Decentralized AI model training across the mesh</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/20 bg-primary/5">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-xs font-display text-muted-foreground tracking-wider">EPOCH</span>
          <span className="text-sm font-black text-primary glow-text">{metrics?.currentRound}</span>
          <span className="text-xs text-muted-foreground/40">/ {metrics?.totalRounds}</span>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.4 }}>
        <div className="vortex-panel p-4 mb-1">
          <div className="flex justify-between text-[10px] font-display tracking-widest text-muted-foreground/50 mb-2">
            <span>TRAINING PROGRESS</span>
            <span className="text-primary">{progressPct.toFixed(1)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-background/60 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, hsl(196 100% 40%), hsl(196 100% 60%))', boxShadow: '0 0 10px hsl(196 100% 55% / 0.5)' }}
            />
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users, color: "#60a5fa", bg: "#60a5fa", label: "Contributors", value: `${metrics?.participatingNodes}`, sub: `of ${metrics?.totalNodes} nodes` },
          { icon: BrainCircuit, color: "#10b981", bg: "#10b981", label: "Global Accuracy", value: `${(metrics?.globalAccuracy! * 100).toFixed(1)}%`, sub: "model performance", glow: true },
          { icon: Shield, color: "#f59e0b", bg: "#f59e0b", label: "Free Riders", value: `${metrics?.freeRidersDetected}`, sub: "blocked anomalies", alert: (metrics?.freeRidersDetected || 0) > 0 },
          { icon: Database, color: "hsl(260 100% 68%)", bg: "#a855f7", label: "Model Delta", value: `${metrics?.modelSizeKb?.toLocaleString()} KB`, sub: "gradient size" },
        ].map(({ icon: Icon, color, bg, label, value, sub, glow, alert }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}>
            <div className="vortex-stat-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-xl" style={{ background: `${bg}15`, border: `1px solid ${bg}25` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                {alert && <Badge variant="destructive" className="text-[9px] font-display px-1.5">ALERT</Badge>}
              </div>
              <div className="text-2xl font-black" style={{ color: glow ? color : undefined, textShadow: glow ? `0 0 16px ${color}` : undefined }}>{value}</div>
              <div className="text-[10px] font-display text-muted-foreground/50 tracking-wider mt-1 uppercase">{label}</div>
              <div className="text-[10px] font-mono text-muted-foreground/30 mt-0.5">{sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
          <div className="vortex-panel p-5">
            <div className="flex items-center gap-2.5 mb-5">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="font-display font-bold text-sm tracking-wider">ACCURACY CONVERGENCE</span>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(196 100% 55%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(196 100% 55%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(196 100% 55% / 0.07)" vertical={false} />
                  <XAxis dataKey="round" stroke="hsl(215 25% 45%)" fontSize={9} tickLine={false} axisLine={false} fontFamily="Orbitron" interval="preserveStartEnd" />
                  <YAxis stroke="hsl(215 25% 45%)" fontSize={9} tickLine={false} axisLine={false} domain={['auto', 100]} tickFormatter={v => `${v}%`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(220 45% 6%)', borderColor: 'hsl(196 100% 55% / 0.3)', borderRadius: '8px', fontFamily: 'Rajdhani' }} formatter={(v: number) => [`${v}%`, 'Accuracy']} labelStyle={{ color: 'hsl(196 100% 55%)' }} />
                  <Area type="monotone" dataKey="accuracy" stroke="hsl(196 100% 55%)" strokeWidth={2.5} fillOpacity={1} fill="url(#accGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.4 }}>
          <div className="vortex-panel p-5">
            <div className="flex items-center gap-2.5 mb-5">
              <Activity className="w-4 h-4 text-accent" />
              <span className="font-display font-bold text-sm tracking-wider">LOSS REDUCTION</span>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(260 100% 68% / 0.07)" vertical={false} />
                  <XAxis dataKey="round" stroke="hsl(215 25% 45%)" fontSize={9} tickLine={false} axisLine={false} fontFamily="Orbitron" interval="preserveStartEnd" />
                  <YAxis stroke="hsl(215 25% 45%)" fontSize={9} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(220 45% 6%)', borderColor: 'hsl(260 100% 68% / 0.3)', borderRadius: '8px', fontFamily: 'Rajdhani' }} formatter={(v: number) => [v.toFixed(4), 'Loss']} labelStyle={{ color: 'hsl(260 100% 68%)' }} />
                  <Line type="monotone" dataKey="loss" stroke="hsl(260 100% 68%)" strokeWidth={2.5} dot={false} style={{ filter: 'drop-shadow(0 0 4px hsl(260 100% 68% / 0.5))' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

import { useState } from "react"
import { useTransportPrediction } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BrainCircuit, Cpu, ShieldAlert, ArrowRight, Zap } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { motion, AnimatePresence } from "framer-motion"

export default function AIRouter() {
  const predict = useTransportPrediction()
  const [formData, setFormData] = useState({
    fromNodeId: "",
    toNodeId: "",
    messageSize: 1024,
    urgency: "normal" as any
  })
  const [result, setResult] = useState<any>(null)

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await predict.mutateAsync(formData)
    setResult(res)
  }

  const chartData = result ? Object.entries(result.scores).map(([name, value]) => ({
    name: name.toUpperCase(),
    value: Math.round((value as number) * 100),
    isRecommended: name === result.recommended
  })) : []

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-display font-black text-foreground tracking-wider">NEURAL ROUTER</h1>
          <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">VORTEX AI</div>
        </div>
        <p className="text-muted-foreground text-sm">AI-powered transport pathway analysis and selection</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
          <div className="vortex-panel p-5 h-full">
            <div className="flex items-center gap-2.5 mb-5">
              <Cpu className="w-4 h-4 text-primary" />
              <span className="font-display font-bold text-sm tracking-wider">ROUTE PARAMETERS</span>
            </div>
            <form onSubmit={handlePredict} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-display text-primary tracking-widest uppercase">Source Node ID</label>
                <Input required value={formData.fromNodeId} onChange={e => setFormData({...formData, fromNodeId: e.target.value})} placeholder="VTX-A1 or NODE-ID" className="cyber-input font-mono text-sm" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-display text-primary tracking-widest uppercase">Destination Node ID</label>
                <Input required value={formData.toNodeId} onChange={e => setFormData({...formData, toNodeId: e.target.value})} placeholder="VTX-Z9 or NODE-ID" className="cyber-input font-mono text-sm" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-display text-primary tracking-widest uppercase">Payload Size (bytes)</label>
                <Input required type="number" value={formData.messageSize} onChange={e => setFormData({...formData, messageSize: parseInt(e.target.value)})} className="cyber-input font-mono text-sm" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-display text-primary tracking-widest uppercase">QoS Priority</label>
                <select className="flex h-10 w-full cyber-input px-3 py-2 text-sm font-mono" value={formData.urgency} onChange={e => setFormData({...formData, urgency: e.target.value as any})}>
                  <option value="low">LOW — Background Sync</option>
                  <option value="normal">NORMAL — Telemetry</option>
                  <option value="high">HIGH — Alert</option>
                  <option value="critical">CRITICAL — Command</option>
                </select>
              </div>
              <Button type="submit" className="w-full mt-6 font-display tracking-wider gap-2" disabled={predict.isPending} style={{ boxShadow: predict.isPending ? 'none' : '0 0 20px hsl(196 100% 55% / 0.3)' }}>
                <BrainCircuit className="w-4 h-4" />
                {predict.isPending ? "COMPUTING VECTOR..." : "ANALYZE PATHWAY"}
              </Button>
            </form>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.4 }} className="lg:col-span-2">
          <div className="vortex-panel p-5 h-full flex flex-col min-h-[480px]">
            <div className="flex items-center gap-2.5 mb-5">
              <BrainCircuit className="w-4 h-4 text-accent" />
              <span className="font-display font-bold text-sm tracking-wider">NEURAL PATHWAY ANALYSIS</span>
            </div>

            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col items-center justify-center gap-4 text-muted-foreground/30">
                  <BrainCircuit className="w-16 h-16" />
                  <div className="text-center space-y-1">
                    <p className="text-xs font-display tracking-widest">AWAITING PARAMETERS</p>
                    <p className="text-[10px] font-mono">Enter route params to generate pathway analysis</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col gap-5">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-primary/10 border border-primary/25 rounded-xl p-4 text-center">
                      <div className="text-[9px] font-display text-muted-foreground/60 tracking-widest mb-1">RECOMMENDED</div>
                      <div className="text-xl font-black text-primary glow-text uppercase tracking-widest">{result.recommended}</div>
                    </div>
                    <div className="bg-background/40 border border-border/30 rounded-xl p-4 text-center">
                      <div className="text-[9px] font-display text-muted-foreground/60 tracking-widest mb-1">CONFIDENCE</div>
                      <div className="text-xl font-black text-foreground">{(result.confidence * 100).toFixed(1)}%</div>
                    </div>
                    <div className="bg-accent/10 border border-accent/25 rounded-xl p-4 text-center">
                      <div className="text-[9px] font-display text-muted-foreground/60 tracking-widest mb-1">EST. LATENCY</div>
                      <div className="text-xl font-black text-accent glow-text-accent">{result.estimatedLatencyMs}ms</div>
                    </div>
                  </div>

                  <div className="flex-1 min-h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(196 100% 55% / 0.08)" vertical={false} />
                        <XAxis dataKey="name" stroke="hsl(215 25% 55%)" fontSize={10} tickLine={false} axisLine={false} fontFamily="Orbitron" />
                        <YAxis stroke="hsl(215 25% 55%)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(220 45% 6%)', borderColor: 'hsl(196 100% 55% / 0.3)', borderRadius: '8px', fontFamily: 'Rajdhani' }}
                          itemStyle={{ color: 'hsl(195 40% 92%)' }}
                          cursor={{ fill: 'hsl(196 100% 55% / 0.06)' }}
                          formatter={(v: number) => [`${v}%`, 'Score']}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.isRecommended ? 'hsl(196 100% 55%)' : 'hsl(220 40% 20%)'}
                              style={entry.isRecommended ? { filter: 'drop-shadow(0 0 10px hsl(196 100% 55% / 0.7))' } : {}}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {result.fallbacks?.length > 0 && (
                    <div className="flex gap-2 items-center text-xs p-3 rounded-lg border border-amber-500/15 bg-amber-500/5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="text-muted-foreground/60 font-display text-[10px] tracking-wider">FALLBACK CHAIN:</span>
                      {result.fallbacks.map((fb: string, i: number) => (
                        <span key={fb} className="flex items-center gap-1.5">
                          <span className="text-amber-400 font-display text-[10px] font-bold uppercase tracking-wider">{fb}</span>
                          {i < result.fallbacks.length - 1 && <ArrowRight className="w-3 h-3 text-muted-foreground/30" />}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

import { useState } from "react"
import { useTransportPrediction } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BrainCircuit, Cpu, ShieldAlert, ArrowRight } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { motion } from "framer-motion"

export default function AIRouter() {
  const predict = useTransportPrediction()
  const [formData, setFormData] = useState({
    fromNodeId: "NODE-A1",
    toNodeId: "NODE-Z9",
    messageSize: 1024,
    urgency: "normal" as any
  })

  const [result, setResult] = useState<any>(null)

  const handleSimulate = async (e: React.FormEvent) => {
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
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">AI Transport Selector</h1>
        <p className="text-muted-foreground mt-1">Simulate and analyze federated routing decisions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-primary" />
              Simulation Parameters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSimulate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-display text-primary">Source Node ID</label>
                <Input required value={formData.fromNodeId} onChange={e => setFormData({...formData, fromNodeId: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-display text-primary">Destination Node ID</label>
                <Input required value={formData.toNodeId} onChange={e => setFormData({...formData, toNodeId: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-display text-primary">Payload Size (Bytes)</label>
                <Input required type="number" value={formData.messageSize} onChange={e => setFormData({...formData, messageSize: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-display text-primary">QoS Urgency</label>
                <select 
                  className="flex h-10 w-full cyber-input px-3 py-2 text-sm"
                  value={formData.urgency}
                  onChange={e => setFormData({...formData, urgency: e.target.value as any})}
                >
                  <option value="low">Low (Background Sync)</option>
                  <option value="normal">Normal (Telemetry)</option>
                  <option value="high">High (Alerts)</option>
                  <option value="critical">Critical (Command)</option>
                </select>
              </div>
              <Button type="submit" className="w-full mt-6" disabled={predict.isPending}>
                {predict.isPending ? "Computing Vector..." : "Run Prediction Model"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-accent" />
              Neural Pathway Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[400px] flex flex-col">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50">
                <BrainCircuit className="w-16 h-16 mb-4" />
                <p>Awaiting parameters to generate routing vector</p>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/30 rounded-lg mb-6">
                  <div>
                    <div className="text-sm font-display text-muted-foreground">RECOMMENDED VECTOR</div>
                    <div className="text-3xl font-bold text-primary uppercase glow-text tracking-widest">{result.recommended}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-display text-muted-foreground">CONFIDENCE</div>
                    <div className="text-2xl font-bold text-foreground">{(result.confidence * 100).toFixed(1)}%</div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-display text-muted-foreground">EST. LATENCY</div>
                    <div className="text-2xl font-bold text-accent glow-text-accent">{result.estimatedLatencyMs}ms</div>
                  </div>
                </div>

                <div className="flex-1 w-full h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--primary)/0.5)' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                        cursor={{ fill: 'hsl(var(--primary)/0.1)' }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.isRecommended ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} 
                            style={entry.isRecommended ? { filter: 'drop-shadow(0 0 8px hsl(var(--primary)/0.6))' } : {}}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                {result.fallbacks?.length > 0 && (
                  <div className="mt-4 flex gap-2 items-center text-sm">
                    <ShieldAlert className="w-4 h-4 text-orange-400" />
                    <span className="text-muted-foreground">Fallback chain:</span>
                    {result.fallbacks.map((fb: string, i: number) => (
                      <span key={fb} className="flex items-center gap-2">
                        <span className="text-orange-400 uppercase font-bold">{fb}</span>
                        {i < result.fallbacks.length - 1 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

import { useFederatedMetrics } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { BrainCircuit, Users, Shield, Database, Activity } from "lucide-react"

export default function FederatedLearning() {
  const { data: metrics, isLoading } = useFederatedMetrics()

  const chartData = metrics?.roundHistory.map(r => ({
    round: `R${r.round}`,
    accuracy: Math.round(r.accuracy * 1000) / 10,
    loss: Math.round(r.loss * 1000) / 1000,
    participants: r.participants
  })) || []

  if (isLoading) {
    return <div className="p-12 text-center text-primary animate-pulse font-display text-xl">Synchronizing Global Weights...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Global Neural Sync</h1>
          <p className="text-muted-foreground mt-1">Decentralized AI model training metrics</p>
        </div>
        <div className="flex items-center gap-3 bg-primary/10 border border-primary/30 px-4 py-2 rounded-lg">
          <Activity className="w-5 h-5 text-primary animate-pulse" />
          <div className="text-sm">
            <span className="text-muted-foreground">Current Epoch: </span>
            <span className="font-bold text-primary glow-text">{metrics?.currentRound} / {metrics?.totalRounds}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/50">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-blue-500/20 rounded-md"><Users className="w-5 h-5 text-blue-400" /></div>
            </div>
            <div className="text-2xl font-bold text-foreground">{metrics?.participatingNodes} <span className="text-sm text-muted-foreground font-normal">/ {metrics?.totalNodes}</span></div>
            <p className="text-xs text-muted-foreground mt-1">Active Contributors</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-emerald-500/20 rounded-md"><BrainCircuit className="w-5 h-5 text-emerald-400" /></div>
            </div>
            <div className="text-2xl font-bold text-emerald-400 glow-text-emerald">{(metrics?.globalAccuracy! * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Global Accuracy</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-orange-500/20 rounded-md"><Shield className="w-5 h-5 text-orange-400" /></div>
              {metrics!.freeRidersDetected > 0 && <Badge variant="destructive" className="text-[10px]">Alert</Badge>}
            </div>
            <div className="text-2xl font-bold text-orange-400">{metrics?.freeRidersDetected}</div>
            <p className="text-xs text-muted-foreground mt-1">Free Riders Blocked</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-accent/20 rounded-md"><Database className="w-5 h-5 text-accent" /></div>
            </div>
            <div className="text-2xl font-bold text-accent glow-text-accent">{metrics?.modelSizeKb.toLocaleString()} KB</div>
            <p className="text-xs text-muted-foreground mt-1">Model Delta Size</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Training Convergence</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="round" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--primary)/0.5)' }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Area type="monotone" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAcc)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

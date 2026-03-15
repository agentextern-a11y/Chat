import { useNetworkStats, useMessages } from "@/hooks/use-omnimesh"
import { TopologyMap } from "@/components/dashboard/TopologyMap"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatLatency } from "@/lib/utils"
import { Activity, Server, Radio, Zap, ArrowRightLeft, Network, ListEnd } from "lucide-react"

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useNetworkStats()
  const { data: messages, isLoading: msgsLoading } = useMessages(5)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Nexus Core</h1>
          <p className="text-muted-foreground mt-1">Real-time mesh topology and global metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-primary/5 border-primary/30">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-lg">
              <Server className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-display text-muted-foreground uppercase">Active Nodes</p>
              <h3 className="text-2xl font-bold text-foreground glow-text">
                {statsLoading ? "..." : stats?.onlineNodes} <span className="text-sm text-muted-foreground">/ {stats?.totalNodes}</span>
              </h3>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-display text-muted-foreground uppercase">Success Rate</p>
              <h3 className="text-2xl font-bold text-emerald-400 glow-text-emerald">
                {statsLoading ? "..." : `${((stats?.successRate || 0) * 100).toFixed(1)}%`}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-accent/20 rounded-lg">
              <Zap className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm font-display text-muted-foreground uppercase">Avg Latency</p>
              <h3 className="text-2xl font-bold text-accent glow-text-accent">
                {statsLoading ? "..." : formatLatency(stats?.avgLatencyMs || 0)}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <ArrowRightLeft className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-display text-muted-foreground uppercase">Avg Hops</p>
              <h3 className="text-2xl font-bold text-blue-400">
                {statsLoading ? "..." : (stats?.avgHops || 0).toFixed(1)}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-orange-500/20 rounded-lg">
              <Radio className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm font-display text-muted-foreground uppercase">Active Transports</p>
              <div className="flex gap-1 mt-1 flex-wrap">
                {statsLoading ? "..." : stats?.activeTransports.slice(0,3).map(t => (
                  <Badge key={t} variant="outline" className="text-[10px] py-0 px-1 border-orange-500/30 text-orange-400">{t}</Badge>
                ))}
                {(stats?.activeTransports.length || 0) > 3 && <span className="text-xs text-muted-foreground">+</span>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="w-5 h-5 text-primary" />
              Live Topology
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 m-6 mt-0 border border-primary/20 rounded-lg overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
            <TopologyMap />
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListEnd className="w-5 h-5 text-primary" />
              Recent Routing
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {msgsLoading ? (
              <div className="text-center text-muted-foreground py-8 animate-pulse">Intercepting signals...</div>
            ) : (
              messages?.slice(0, 5).map((msg) => (
                <div key={msg.id} className="p-3 border border-border/50 rounded-md bg-background/50 hover:bg-primary/5 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground truncate w-16" title={msg.fromNodeId}>{msg.fromNodeId}</span>
                      <ArrowRightLeft className="w-3 h-3 text-primary/50" />
                      <span className="text-xs font-mono text-muted-foreground truncate w-16" title={msg.toNodeId}>{msg.toNodeId}</span>
                    </div>
                    <Badge variant={msg.success ? "success" : "destructive"}>
                      {msg.success ? "OK" : "FAIL"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase text-accent font-bold">{msg.transport}</span>
                    <span className="text-muted-foreground">{msg.hops} hops • {formatLatency(msg.latencyMs)}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

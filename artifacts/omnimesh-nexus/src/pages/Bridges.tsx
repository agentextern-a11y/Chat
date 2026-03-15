import { useBridges } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Cpu, Repeat, ShieldAlert, Split } from "lucide-react"

export default function Bridges() {
  const { data: bridges, isLoading } = useBridges()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Bridge Monitor</h1>
          <p className="text-muted-foreground mt-1">Status of all cross-layer translation nodes</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12 text-primary animate-pulse">Syncing bridge telemetry...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bridges?.map((bridge) => (
            <Card key={bridge.id} className="relative overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="absolute top-0 right-0 p-4">
                <div className={`w-2 h-2 rounded-full ${
                  bridge.status === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 
                  bridge.status === 'degraded' ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' : 
                  'bg-destructive shadow-[0_0_8px_#ef4444]'
                }`} />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-accent" />
                  {bridge.name}
                </CardTitle>
                <CardDescription className="font-mono text-xs">{bridge.bridgeId}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-background/50 p-3 rounded-md border border-border/50">
                    <div className="text-xs text-muted-foreground uppercase font-display mb-1">Access Downlinks</div>
                    <div className="text-xl font-bold text-foreground">{bridge.accessNodesCount}</div>
                  </div>
                  <div className="bg-background/50 p-3 rounded-md border border-border/50">
                    <div className="text-xs text-muted-foreground uppercase font-display mb-1">Backbone Uplinks</div>
                    <div className="text-xl font-bold text-foreground">{bridge.backboneNodesCount}</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground"><Repeat className="w-4 h-4 text-primary" /> Messages Routed</span>
                    <span className="font-mono">{bridge.messagesRouted.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground"><ShieldAlert className="w-4 h-4 text-orange-400" /> Deduplicated</span>
                    <span className="font-mono">{bridge.deduplicated.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground"><Split className="w-4 h-4 text-accent" /> AI Decisions</span>
                    <span className="font-mono text-accent glow-text-accent">{bridge.aiDecisions.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {bridges?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground cyber-panel">
              No bridge nodes detected in the sector.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

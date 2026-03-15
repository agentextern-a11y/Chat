import { useMessages } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatLatency } from "@/lib/utils"
import { format } from "date-fns"
import { ListEnd, ArrowRightLeft, BrainCircuit } from "lucide-react"

export default function MessageLog() {
  const { data: messages, isLoading } = useMessages(100)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Routing Ledger</h1>
          <p className="text-muted-foreground mt-1">Real-time log of multi-layer transmissions</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListEnd className="w-5 h-5 text-primary" />
            Message History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center animate-pulse text-primary">Decrypting stream...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Transport</TableHead>
                  <TableHead>Layer</TableHead>
                  <TableHead>AI Confidence</TableHead>
                  <TableHead>Metrics</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages?.map((msg) => (
                  <TableRow key={msg.id} className="group">
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {format(new Date(msg.createdAt), 'HH:mm:ss.SSS')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 font-mono text-sm">
                        <span className="text-foreground">{msg.fromNodeId}</span>
                        <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />
                        <span className="text-foreground">{msg.toNodeId}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-accent font-bold text-xs uppercase glow-text-accent">{msg.transport}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[10px]">{msg.layer}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <BrainCircuit className="w-3 h-3 text-primary" />
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary" 
                            style={{ width: `${msg.aiConfidence * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{(msg.aiConfidence * 100).toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {msg.hops} hops • {formatLatency(msg.latencyMs)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={msg.success ? "success" : "destructive"}>
                        {msg.success ? "DELIVERED" : "DROPPED"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

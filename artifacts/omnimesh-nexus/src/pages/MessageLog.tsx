import { useMessages } from "@/hooks/use-omnimesh"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatLatency } from "@/lib/utils"
import { format } from "date-fns"
import { ListEnd, ArrowRightLeft, BrainCircuit, Activity } from "lucide-react"
import { motion } from "framer-motion"

const TRANSPORT_COLORS: Record<string, string> = {
  ble: "hsl(196 100% 55%)",
  lora: "hsl(260 100% 68%)",
  sms: "#f59e0b",
  satellite: "#60a5fa",
  ip: "#10b981",
  meshtastic: "#fb923c",
}

export default function MessageLog() {
  const { data: messages, isLoading } = useMessages(100)

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-black text-foreground tracking-wider">SIGNAL LOG</h1>
            <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">VORTEX</div>
          </div>
          <p className="text-muted-foreground text-sm">Real-time multi-layer transmission ledger</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-primary/15 bg-primary/5">
            <Activity className="w-3.5 h-3.5 text-primary animate-pulse" />
            <span className="text-[10px] font-display text-muted-foreground/60 tracking-widest">{messages?.length || 0} SIGNALS</span>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
        <div className="vortex-panel">
          <div className="flex items-center gap-2.5 p-5 pb-4 border-b border-primary/10">
            <ListEnd className="w-4 h-4 text-primary" />
            <span className="font-display font-bold text-sm tracking-wider">TRANSMISSION HISTORY</span>
          </div>
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
                  <p className="text-xs font-display text-muted-foreground/50 tracking-widest animate-pulse">DECRYPTING STREAM...</p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-primary/10 hover:bg-transparent">
                    {["Timestamp", "Routing Path", "Transport", "Layer", "AI Confidence", "Metrics", "Status"].map(h => (
                      <TableHead key={h} className="text-[9px] font-display tracking-widest text-muted-foreground/40 uppercase">{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages?.map((msg) => {
                    const tColor = TRANSPORT_COLORS[msg.transport] || "hsl(196 100% 55%)"
                    return (
                      <TableRow key={msg.id} className="border-primary/5 hover:bg-primary/3 transition-colors">
                        <TableCell className="text-[10px] text-muted-foreground/40 font-mono">
                          {format(new Date(msg.createdAt), 'HH:mm:ss.SSS')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <span className="text-foreground/80">{msg.fromNodeId}</span>
                            <ArrowRightLeft className="w-2.5 h-2.5 text-muted-foreground/30 flex-shrink-0" />
                            <span className="text-foreground/80">{msg.toNodeId}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-[10px] font-display font-bold uppercase tracking-wider" style={{ color: tColor, textShadow: `0 0 8px ${tColor}80` }}>
                            {msg.transport}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="uppercase text-[9px] font-display border-primary/20 text-primary/50">{msg.layer}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <BrainCircuit className="w-3 h-3 text-primary/40" />
                            <div className="w-14 h-1 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${msg.aiConfidence * 100}%`, boxShadow: '0 0 6px hsl(196 100% 55% / 0.5)' }} />
                            </div>
                            <span className="text-[10px] font-mono text-muted-foreground/40">{(msg.aiConfidence * 100).toFixed(0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-[10px] font-mono text-muted-foreground/40">
                          {msg.hops}h · {formatLatency(msg.latencyMs)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={msg.success ? "success" : "destructive"} className="text-[9px] font-display tracking-wider">
                            {msg.success ? "DELIVERED" : "DROPPED"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {messages?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground/30 font-display text-xs tracking-widest">
                        NO SIGNALS RECORDED IN CURRENT LOG WINDOW
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

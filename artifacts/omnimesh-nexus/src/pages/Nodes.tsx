import { useState } from "react"
import { useNodes, useCreateMeshNode, useDeleteMeshNode } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Network, Plus, Trash2, Signal, Battery, Activity } from "lucide-react"
import { motion } from "framer-motion"

const STATUS_CONFIG = {
  online: { label: "ONLINE", color: "#10b981", shadow: "#10b981" },
  degraded: { label: "DEGRADED", color: "#f59e0b", shadow: "#f59e0b" },
  offline: { label: "OFFLINE", color: "#f43f5e", shadow: "#f43f5e" },
} as const

export default function Nodes() {
  const { data: nodes, isLoading } = useNodes()
  const createNode = useCreateMeshNode()
  const deleteNode = useDeleteMeshNode()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({ name: "", layer: "access", transport: "ble", lat: 0, lng: 0 })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await createNode.mutateAsync({
      nodeId: `VTX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      ...formData
    })
    setIsDialogOpen(false)
    setFormData({ name: "", layer: "access", transport: "ble", lat: 0, lng: 0 })
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-black text-foreground tracking-wider">NODE MATRIX</h1>
            <div className="px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-mono text-primary/70 tracking-widest">VORTEX</div>
          </div>
          <p className="text-muted-foreground text-sm">Manage all physical and virtual mesh participants</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 font-display tracking-wider" style={{ boxShadow: '0 0 20px hsl(196 100% 55% / 0.25)' }}>
              <Plus className="w-4 h-4" /> PROVISION NODE
            </Button>
          </DialogTrigger>
          <DialogContent className="vortex-panel border-primary/20">
            <DialogHeader>
              <DialogTitle className="font-display tracking-wider text-primary">PROVISION MESH NODE</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-display text-primary tracking-wider uppercase">Node Designation</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. SECTOR-7G-ALPHA" className="cyber-input font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-display text-primary tracking-wider uppercase">Network Layer</label>
                  <select className="flex h-10 w-full cyber-input px-3 py-2 text-sm font-mono" value={formData.layer} onChange={e => setFormData({...formData, layer: e.target.value})}>
                    <option value="access">ACCESS (Edge)</option>
                    <option value="bridge">BRIDGE (Relay)</option>
                    <option value="backbone">BACKBONE (Core)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-display text-primary tracking-wider uppercase">Transport</label>
                  <select className="flex h-10 w-full cyber-input px-3 py-2 text-sm font-mono" value={formData.transport} onChange={e => setFormData({...formData, transport: e.target.value})}>
                    <option value="ble">BLUETOOTH LE</option>
                    <option value="lora">LoRa</option>
                    <option value="meshtastic">MESHTASTIC</option>
                    <option value="ip">TCP / IP</option>
                    <option value="satellite">SATELLITE</option>
                    <option value="sms">SMS</option>
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full mt-4 font-display tracking-wider" disabled={createNode.isPending}>
                {createNode.isPending ? "INITIALIZING..." : "EXECUTE PROVISIONING"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
        <Card className="vortex-panel border-primary/15">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2.5 font-display tracking-wider text-sm">
              <Network className="w-4 h-4 text-primary" />
              ACTIVE NODE REGISTRY
              <Badge variant="outline" className="ml-auto text-[10px] font-mono border-primary/30 text-primary/70">
                {nodes?.length || 0} NODES
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-40 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
                  <p className="text-xs font-display text-muted-foreground/50 tracking-widest animate-pulse">SCANNING FREQUENCIES...</p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-primary/10 hover:bg-transparent">
                    <TableHead className="text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Status</TableHead>
                    <TableHead className="text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Node ID & Name</TableHead>
                    <TableHead className="text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Layer</TableHead>
                    <TableHead className="text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Transport</TableHead>
                    <TableHead className="text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Telemetry</TableHead>
                    <TableHead className="text-right text-[10px] font-display tracking-widest text-muted-foreground/60 uppercase">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nodes?.map((node) => {
                    const sc = STATUS_CONFIG[node.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.offline
                    return (
                      <TableRow key={node.id} className="group border-primary/5 hover:bg-primary/3 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sc.color, boxShadow: `0 0 8px ${sc.shadow}` }} />
                            <span className="text-[10px] font-display tracking-wider" style={{ color: sc.color }}>{sc.label}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-sm text-foreground">{node.name}</div>
                          <div className="text-[10px] font-mono text-muted-foreground/50 mt-0.5">{node.nodeId}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="uppercase text-[9px] font-display border-primary/20 text-primary/60">{node.layer}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-display uppercase text-primary glow-text tracking-wider">{node.transport}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground/60 font-mono">
                            <div className="flex items-center gap-1">
                              <Signal className="w-3 h-3 text-primary/50" />
                              <span>{node.signalStrength}dBm</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Battery className="w-3 h-3 text-emerald-400/50" />
                              <span>{Math.round(node.batteryLevel)}%</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Activity className="w-3 h-3 text-blue-400/50" />
                              <span>{node.neighborCount}p</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost" size="icon"
                            onClick={() => { if (confirm("Decommission this node from the VORTEX mesh?")) deleteNode.mutateAsync({ nodeId: node.id }) }}
                            className="hover:text-rose-400 hover:bg-rose-500/10 w-7 h-7"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {nodes?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground/40 font-display text-xs tracking-widest">
                        NO NODES DETECTED IN CURRENT SECTOR
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

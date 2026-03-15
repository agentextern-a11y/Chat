import { useState } from "react"
import { useNodes, useCreateMeshNode, useDeleteMeshNode } from "@/hooks/use-omnimesh"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Network, Plus, Trash2, Signal, Battery, Activity } from "lucide-react"

export default function Nodes() {
  const { data: nodes, isLoading } = useNodes()
  const createNode = useCreateMeshNode()
  const deleteNode = useDeleteMeshNode()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "",
    layer: "access",
    transport: "ble",
    lat: 0,
    lng: 0
  })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await createNode.mutateAsync({
      nodeId: `NODE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      ...formData
    })
    setIsDialogOpen(false)
  }

  const handleDelete = (id: number) => {
    if (confirm("Decommission this node from the mesh?")) {
      deleteNode.mutateAsync({ nodeId: id })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Mesh Nodes</h1>
          <p className="text-muted-foreground mt-1">Manage physical and virtual participants</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-[0_0_15px_rgba(0,243,255,0.3)]">
              <Plus className="w-4 h-4" /> Provision Node
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Provision New Mesh Node</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-display text-primary">Designation</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Sector-7G-Alpha" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-display text-primary">Network Layer</label>
                  <select 
                    className="flex h-10 w-full cyber-input px-3 py-2 text-sm"
                    value={formData.layer}
                    onChange={e => setFormData({...formData, layer: e.target.value})}
                  >
                    <option value="access">Access (Edge)</option>
                    <option value="bridge">Bridge (Relay)</option>
                    <option value="backbone">Backbone (Core)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-display text-primary">Primary Transport</label>
                  <select 
                    className="flex h-10 w-full cyber-input px-3 py-2 text-sm"
                    value={formData.transport}
                    onChange={e => setFormData({...formData, transport: e.target.value})}
                  >
                    <option value="ble">Bluetooth LE</option>
                    <option value="lora">LoRa</option>
                    <option value="meshtastic">Meshtastic</option>
                    <option value="ip">TCP/IP</option>
                    <option value="satellite">Satellite</option>
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full mt-4" disabled={createNode.isPending}>
                {createNode.isPending ? "Initializing Sequence..." : "Execute Provisioning"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5 text-primary" />
            Active Node Registry
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-32 flex items-center justify-center animate-pulse text-primary">Scanning frequencies...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Node ID & Name</TableHead>
                  <TableHead>Layer</TableHead>
                  <TableHead>Transport</TableHead>
                  <TableHead>Telemetry</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nodes?.map((node) => (
                  <TableRow key={node.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${
                          node.status === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 
                          node.status === 'degraded' ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' : 
                          'bg-destructive shadow-[0_0_8px_#ef4444]'
                        }`} />
                        <span className="capitalize text-xs font-bold text-muted-foreground">{node.status}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-foreground">{node.name}</div>
                      <div className="text-xs font-mono text-muted-foreground">{node.nodeId}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[10px]">{node.layer}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-accent uppercase font-bold text-xs glow-text-accent">{node.transport}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1" title="Signal Strength">
                          <Signal className="w-3 h-3 text-primary" /> {node.signalStrength}dBm
                        </div>
                        <div className="flex items-center gap-1" title="Battery">
                          <Battery className="w-3 h-3 text-emerald-400" /> {node.batteryLevel}%
                        </div>
                        <div className="flex items-center gap-1" title="Neighbors">
                          <Activity className="w-3 h-3 text-blue-400" /> {node.neighborCount} peers
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(node.id)} className="hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {nodes?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No nodes detected in current sector.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

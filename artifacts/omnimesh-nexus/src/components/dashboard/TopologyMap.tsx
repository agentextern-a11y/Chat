import { useEffect, useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useNodes } from "@/hooks/use-omnimesh"

interface NodePos {
  id: string
  x: number
  y: number
  status: string
  layer: string
  name: string
}

export function TopologyMap() {
  const { data: nodes, isLoading } = useNodes()
  const [positions, setPositions] = useState<NodePos[]>([])
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  // Deterministic but "scattered" placement based on IDs to look like a mesh
  useEffect(() => {
    if (!nodes) return
    
    // Seeded random function simple
    const seed = (s: string) => {
      let h = 0;
      for(let i = 0; i < s.length; i++) h = Math.imul(31, h) + s.charCodeAt(i) | 0;
      return () => (h = Math.imul(152, h) + 1 | 0) / 2147483648 + 0.5;
    }

    const pos = nodes.map(node => {
      const rand = seed(node.nodeId)
      // cluster backbone in center, access on edges
      let radius = 0
      let angle = rand() * Math.PI * 2
      
      if (node.layer === 'backbone') radius = rand() * 20
      else if (node.layer === 'bridge') radius = 25 + rand() * 15
      else radius = 50 + rand() * 40 // access

      return {
        id: node.nodeId,
        x: 50 + radius * Math.cos(angle),
        y: 50 + radius * Math.sin(angle),
        status: node.status,
        layer: node.layer,
        name: node.name
      }
    })
    setPositions(pos)
  }, [nodes])

  const links = useMemo(() => {
    if (!positions.length) return []
    const lines = []
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x
        const dy = positions[i].y - positions[j].y
        const dist = Math.sqrt(dx*dx + dy*dy)
        
        // Link nodes that are close to simulate mesh range
        if (dist < 25) {
          lines.push({ source: positions[i], target: positions[j], dist })
        }
      }
    }
    return lines
  }, [positions])

  if (isLoading) {
    return <div className="w-full h-full flex items-center justify-center text-primary animate-pulse">Initializing Scanner...</div>
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-background/50 rounded-lg">
      <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {links.map((link, i) => (
          <motion.line
            key={`link-${i}`}
            x1={`${link.source.x}%`}
            y1={`${link.source.y}%`}
            x2={`${link.target.x}%`}
            y2={`${link.target.y}%`}
            stroke="hsl(var(--primary))"
            strokeWidth={0.2}
            strokeOpacity={hoveredNode === link.source.id || hoveredNode === link.target.id ? 0.8 : 0.15}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: i * 0.02 }}
          />
        ))}

        {positions.map((node, i) => {
          let color = "hsl(var(--primary))"
          if (node.status === 'offline') color = "hsl(var(--destructive))"
          if (node.status === 'degraded') color = "hsl(var(--warning, 45 100% 50%))" // Amber fallback
          
          let size = 1.5
          if (node.layer === 'backbone') size = 3
          else if (node.layer === 'bridge') size = 2

          const isHovered = hoveredNode === node.id

          return (
            <motion.g 
              key={node.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              className="cursor-pointer cursor-crosshair"
            >
              {isHovered && (
                <circle cx={`${node.x}%`} cy={`${node.y}%`} r={size * 3} fill={color} opacity="0.2" className="animate-ping" />
              )}
              <circle
                cx={`${node.x}%`}
                cy={`${node.y}%`}
                r={size}
                fill="hsl(var(--background))"
                stroke={color}
                strokeWidth={0.5}
                style={{
                  filter: `drop-shadow(0 0 ${isHovered ? '4px' : '2px'} ${color})`
                }}
              />
              {isHovered && (
                <text 
                  x={`${node.x}%`} 
                  y={`${node.y - size - 2}%`} 
                  textAnchor="middle" 
                  fill={color} 
                  fontSize="2.5" 
                  className="font-display drop-shadow-md pointer-events-none"
                >
                  {node.name}
                </text>
              )}
            </motion.g>
          )
        })}
      </svg>
      <div className="absolute bottom-4 right-4 flex gap-4 text-xs font-display text-muted-foreground bg-background/80 px-3 py-2 rounded-md border border-primary/20 backdrop-blur-md">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-primary shadow-[0_0_5px_rgba(0,243,255,0.5)] bg-background"></div>Online</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)] bg-background"></div>Degraded</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-destructive shadow-[0_0_5px_rgba(255,0,100,0.5)] bg-background"></div>Offline</div>
      </div>
    </div>
  )
}

'use client';
import type { SystemState, DeadlockCycle } from '@/lib/types';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useMemo } from 'react';

interface Props {
  systemState: SystemState;
  cycle: DeadlockCycle;
}

interface Node {
  id: string;
  type: 'process' | 'resource';
  x: number;
  y: number;
  size: number;
}

interface Edge {
  source: string;
  target: string;
  type: 'request' | 'allocation';
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glassmorphism rounded-lg p-2 text-sm">
        <p className="font-bold">{`ID: ${data.id}`}</p>
        <p className="capitalize">{`Type: ${data.type}`}</p>
      </div>
    );
  }
  return null;
};

const CustomizedDot = (props: any) => {
  const { cx, cy, payload, cycle } = props;
  const isCycleNode = cycle.includes(payload.id);
  const color = payload.type === 'process' ? 'hsl(var(--primary))' : 'hsl(var(--accent))';
  const r = 10;
  
  return (
    <>
      <path 
        d={`M${cx - r},${cy} L${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} Z`}
        fill={color}
        stroke={isCycleNode ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'}
        strokeWidth={isCycleNode ? 3 : 1.5}
      />
      <text x={cx} y={cy} dy={-r - 5} fill="hsl(var(--foreground))" fontSize={14} textAnchor="middle" className="font-bold font-code">
        {payload.id}
      </text>
    </>
  );
};


export default function RagVisualization({ systemState, cycle }: Props) {
  const { nodes, edges } = useMemo(() => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];
    
    const width = 400;
    const height = 300;
    const cx = width / 2;
    const cy = height / 2;

    const allGraphNodes = [
      ...systemState.processes.map(p => ({ id: p.id, type: 'process' as const })),
      ...systemState.resources.map(r => ({ id: r.id, type: 'resource' as const })),
    ];
    const totalNodes = allGraphNodes.length;
    const radius = Math.min(width, height) / 2 - 40; // Circle radius

    allGraphNodes.forEach((node, i) => {
      const angle = (i / totalNodes) * 2 * Math.PI - Math.PI / 2; // Start from top
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      newNodes.push({ ...node, x, y, size: 100 });
    });
    
    systemState.processes.forEach(p => {
        // Request edges
        Object.keys(p.requested).forEach(rId => {
            if (p.requested[rId] > 0) {
                newEdges.push({ source: p.id, target: rId, type: 'request' });
            }
        });
        // Allocation edges
        Object.keys(p.allocated).forEach(rId => {
             if (p.allocated[rId] > 0) {
                newEdges.push({ source: rId, target: p.id, type: 'allocation' });
            }
        })
    });
    
    return { nodes: newNodes, edges: newEdges };
  }, [systemState]);

  const cycleSet = new Set(cycle);

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <XAxis type="number" dataKey="x" hide domain={[0, 400]} />
          <YAxis type="number" dataKey="y" hide domain={[0, 300]} />
          <ZAxis type="number" dataKey="size" range={[100, 100]} />
          
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />

          {/* Draw Edges */}
          {edges.map((edge, index) => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);

            if (!sourceNode || !targetNode) return null;
            
            const isCycleEdge = cycleSet.has(sourceNode.id) && cycleSet.has(targetNode.id) &&
              cycle.indexOf(sourceNode.id) === (cycle.indexOf(targetNode.id) - 1 + cycle.length) % cycle.length;

            let strokeColor = 'hsl(var(--border))';
            let markerId = '';

            if (isCycleEdge) {
                strokeColor = 'hsl(var(--destructive))';
                markerId = 'url(#arrow-destructive)';
            } else if (edge.type === 'request') {
                strokeColor = 'hsl(var(--primary))';
                markerId = 'url(#arrow-request)';
            } else if (edge.type === 'allocation') {
                strokeColor = 'hsl(var(--accent))';
                markerId = 'url(#arrow-allocation)';
            }
            
            const { x: x1, y: y1 } = sourceNode;
            let { x: x2, y: y2 } = targetNode;
            
            const nodeRadius = 12; // A bit larger than the diamond's 'r' (10)
            const dx = x2 - x1;
            const dy = y2 - y1;
            const length = Math.sqrt(dx * dx + dy * dy);

            if (length > 0) {
              const unitDx = dx / length;
              const unitDy = dy / length;
              x2 = x2 - unitDx * nodeRadius;
              y2 = y2 - unitDy * nodeRadius;
            }

            return (
              <line
                key={`edge-${index}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={strokeColor}
                strokeWidth={isCycleEdge ? 2.5 : 1.5}
                markerEnd={markerId}
              />
            );
          })}

          <Scatter 
            name="Nodes" 
            data={nodes} 
            fill="hsl(var(--primary))" 
            shape={<CustomizedDot cycle={cycle} />} 
          />
          
          <defs>
            <marker id="arrow-request" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--primary))" />
            </marker>
            <marker id="arrow-allocation" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--accent))" />
            </marker>
            <marker id="arrow-destructive" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--destructive))" />
            </marker>
          </defs>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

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
        d={`M${cx},${cy - r} L${cx + r},${cy} L${cx},${cy + r} L${cx - r},${cy} Z`}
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
    const xMargin = 60;
    const yMargin = 40;

    const processes = systemState.processes;
    const resources = systemState.resources;
    const processCount = processes.length;
    const resourceCount = resources.length;

    // Place processes on the left half of the diamond
    if (processCount > 0) {
      processes.forEach((p, i) => {
        const t = (i + 0.5) / processCount;
        let x: number, y: number;

        if (t <= 0.5) { // Bottom-to-left edge
          const t2 = t * 2;
          x = cx + (xMargin - cx) * t2;
          y = (height - yMargin) + (cy - (height - yMargin)) * t2;
        } else { // Left-to-top edge
          const t2 = (t - 0.5) * 2;
          x = xMargin + (cx - xMargin) * t2;
          y = cy + (yMargin - cy) * t2;
        }
        newNodes.push({ id: p.id, type: 'process', x, y, size: 100 });
        Object.keys(p.requested).forEach(rId => newEdges.push({ source: p.id, target: rId, type: 'request' }));
      });
    }

    // Place resources on the right half of the diamond
    if (resourceCount > 0) {
      resources.forEach((r, i) => {
        const t = (i + 0.5) / resourceCount;
        let x: number, y: number;
        if (t <= 0.5) { // Bottom-to-right edge
          const t2 = t * 2;
          x = cx + ((width - xMargin) - cx) * t2;
          y = (height - yMargin) + (cy - (height - yMargin)) * t2;
        } else { // Right-to-top edge
          const t2 = (t - 0.5) * 2;
          x = (width - xMargin) + (cx - (width - xMargin)) * t2;
          y = cy + (yMargin - cy) * t2;
        }
        newNodes.push({ id: r.id, type: 'resource', x, y, size: 100 });
        systemState.processes.forEach(p => {
            if (p.allocated[r.id]) {
                newEdges.push({ source: r.id, target: p.id, type: 'allocation' });
            }
        });
      });
    }
    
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

            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            const curvature = 0.2;
            const controlX = midX + (y2 - y1) * curvature;
            const controlY = midY - (x2 - x1) * curvature;
            
            // Adjust the end point to not overlap the node
            const nodeRadius = 12; // A bit larger than the diamond's 'r' (10)
            const dx = x2 - controlX;
            const dy = y2 - controlY;
            const length = Math.sqrt(dx * dx + dy * dy);

            if (length > 0) {
              const unitDx = dx / length;
              const unitDy = dy / length;
              x2 = x2 - unitDx * nodeRadius;
              y2 = y2 - unitDy * nodeRadius;
            }

            const pathData = `M${x1},${y1} Q${controlX},${controlY} ${x2},${y2}`;

            return (
              <path
                key={`edge-${index}`}
                d={pathData}
                stroke={strokeColor}
                strokeWidth={isCycleEdge ? 2.5 : 1.5}
                fill="none"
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
            <marker id="arrow-request" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--primary))" />
            </marker>
            <marker id="arrow-allocation" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--accent))" />
            </marker>
            <marker id="arrow-destructive" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--destructive))" />
            </marker>
          </defs>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

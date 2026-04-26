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
  Label,
  Dot,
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
  
  return (
    <>
      <Dot cx={cx} cy={cy} r={8} fill={color} stroke={isCycleNode ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} strokeWidth={isCycleNode ? 3 : 1} />
      <text x={cx} y={cy} dy={-15} fill="hsl(var(--foreground))" fontSize={14} textAnchor="middle" className="font-bold font-code">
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
    const pX = width * 0.15;
    const rX = width * 0.85;

    const processCount = systemState.processes.length;
    const resourceCount = systemState.resources.length;

    systemState.processes.forEach((p, i) => {
        newNodes.push({
            id: p.id,
            type: 'process',
            x: pX,
            y: processCount > 1 ? (height / (processCount + 1)) * (i + 1) : height / 2,
            size: 100,
        });
        Object.keys(p.requested).forEach(rId => newEdges.push({ source: p.id, target: rId, type: 'request' }));
    });

    systemState.resources.forEach((r, i) => {
        newNodes.push({
            id: r.id,
            type: 'resource',
            x: rX,
            y: resourceCount > 1 ? (height / (resourceCount + 1)) * (i + 1) : height / 2,
            size: 100,
        });
        systemState.processes.forEach(p => {
            if (p.allocated[r.id]) {
                newEdges.push({ source: r.id, target: p.id, type: 'allocation' });
            }
        });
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

            return (
              <line
                key={`edge-${index}`}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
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
            <marker id="arrow-request" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--primary))" />
            </marker>
            <marker id="arrow-allocation" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--accent))" />
            </marker>
            <marker id="arrow-destructive" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--destructive))" />
            </marker>
          </defs>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

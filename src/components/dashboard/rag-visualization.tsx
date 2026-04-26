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
      <Dot cx={cx} cy={cy} r={6} fill={color} stroke={isCycleNode ? 'hsl(var(--destructive))' : '#fff'} strokeWidth={isCycleNode ? 3 : 1} />
      <text x={cx} y={cy} dy={-12} fill="hsl(var(--foreground))" fontSize={12} textAnchor="middle">
        {payload.id}
      </text>
    </>
  );
};


export default function RagVisualization({ systemState, cycle }: Props) {
  const { nodes, edges } = useMemo(() => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];
    const radius = 150;
    const center = { x: 200, y: 150 };

    const processCount = systemState.processes.length;
    const resourceCount = systemState.resources.length;

    systemState.processes.forEach((p, i) => {
      const angle = (i / processCount) * 2 * Math.PI;
      newNodes.push({
        id: p.id,
        type: 'process',
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle),
        size: 100,
      });
      Object.keys(p.requested).forEach(rId => newEdges.push({ source: p.id, target: rId, type: 'request' }));
    });

    systemState.resources.forEach((r, i) => {
      const angle = (i / resourceCount) * 2 * Math.PI + Math.PI / resourceCount;
      newNodes.push({
        id: r.id,
        type: 'resource',
        x: center.x + (radius * 0.6) * Math.cos(angle),
        y: center.y + (radius * 0.6) * Math.sin(angle),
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
          <XAxis type="number" dataKey="x" hide domain={['dataMin - 50', 'dataMax + 50']} />
          <YAxis type="number" dataKey="y" hide domain={['dataMin - 50', 'dataMax + 50']} />
          <ZAxis type="number" dataKey="size" range={[100, 100]} />
          
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />

          {/* Draw Edges */}
          {edges.map((edge, index) => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);

            if (!sourceNode || !targetNode) return null;

            const isCycleEdge = cycleSet.has(sourceNode.id) && cycleSet.has(targetNode.id) &&
              cycle.indexOf(sourceNode.id) === (cycle.indexOf(targetNode.id) - 1 + cycle.length) % cycle.length;

            return (
              <line
                key={`edge-${index}`}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                stroke={isCycleEdge ? 'hsl(var(--destructive))' : 'hsl(var(--border))'}
                strokeWidth={isCycleEdge ? 2 : 1}
                markerEnd={edge.type === 'request' ? 'url(#arrow-request)' : 'url(#arrow-allocation)'}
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
            <marker id="arrow-request" viewBox="0 0 10 10" refX="13" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--border))" />
            </marker>
            <marker id="arrow-allocation" viewBox="0 0 10 10" refX="13" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--border))" />
            </marker>
          </defs>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

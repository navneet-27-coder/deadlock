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
    const margin = 30;

    const allGraphNodes = [
      ...systemState.processes.map(p => ({ id: p.id, type: 'process' as const })),
      ...systemState.resources.map(r => ({ id: r.id, type: 'resource' as const })),
    ];
    const totalNodes = allGraphNodes.length;

    if (totalNodes > 0) {
      // Points of the diamond layout
      const pTop = { x: cx, y: margin };
      const pRight = { x: width - margin, y: cy };
      const pBottom = { x: cx, y: height - margin };
      const pLeft = { x: margin, y: cy };

      const sideLengths = [
          Math.hypot(pRight.x - pTop.x, pRight.y - pTop.y),
          Math.hypot(pBottom.x - pRight.x, pBottom.y - pRight.y),
          Math.hypot(pLeft.x - pBottom.x, pLeft.y - pBottom.y),
          Math.hypot(pTop.x - pLeft.x, pTop.y - pLeft.y),
      ];
      const perimeter = sideLengths.reduce((a,b) => a+b, 0);

      allGraphNodes.forEach((node, i) => {
        const distanceAlongPerimeter = (perimeter / totalNodes) * i;
        let x, y;

        if (distanceAlongPerimeter < sideLengths[0]) { // Top to Right
          const t = distanceAlongPerimeter / sideLengths[0];
          x = pTop.x + t * (pRight.x - pTop.x);
          y = pTop.y + t * (pRight.y - pTop.y);
        } else if (distanceAlongPerimeter < sideLengths[0] + sideLengths[1]) { // Right to Bottom
          const t = (distanceAlongPerimeter - sideLengths[0]) / sideLengths[1];
          x = pRight.x + t * (pBottom.x - pRight.x);
          y = pRight.y + t * (pBottom.y - pRight.y);
        } else if (distanceAlongPerimeter < sideLengths[0] + sideLengths[1] + sideLengths[2]) { // Bottom to Left
          const t = (distanceAlongPerimeter - sideLengths[0] - sideLengths[1]) / sideLengths[2];
          x = pBottom.x + t * (pLeft.x - pBottom.x);
          y = pBottom.y + t * (pLeft.y - pBottom.y);
        } else { // Left to Top
          const t = (distanceAlongPerimeter - sideLengths[0] - sideLengths[1] - sideLengths[2]) / sideLengths[3];
          x = pLeft.x + t * (pTop.x - pLeft.x);
          y = pLeft.y + t * (pTop.y - pLeft.y);
        }
        newNodes.push({ ...node, x, y, size: 100 });
      });
    }
    
    systemState.processes.forEach(p => {
        Object.keys(p.requested).forEach(rId => {
            if (p.requested[rId] > 0) newEdges.push({ source: p.id, target: rId, type: 'request' });
        });
        Object.keys(p.allocated).forEach(rId => {
             if (p.allocated[rId] > 0) newEdges.push({ source: rId, target: p.id, type: 'allocation' });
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
            
            const r = 10; // "Radius" of the diamond
            const dx = x2 - x1;
            const dy = y2 - y1;
            const lineLength = Math.hypot(dx, dy);

            if (lineLength > 0) {
              const angle = Math.atan2(dy, dx);
              const cosAngle = Math.cos(angle);
              const sinAngle = Math.sin(angle);
              
              // This is the distance from the diamond's center to its edge, at the angle of the line.
              const diamondEdgeDist = r / (Math.abs(cosAngle) + Math.abs(sinAngle));
              
              const newLength = lineLength - diamondEdgeDist;
              
              if (newLength > 0) {
                // Shorten the line so it ends at the node's edge.
                const t = newLength / lineLength;
                x2 = x1 + t * dx;
                y2 = y1 + t * dy;
              } else {
                // If nodes are too close, just draw between centers (or collapse to a point to hide).
                x2 = x1;
                y2 = y1;
              }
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

'use client';

import type { SystemState, DeadlockCycle } from '@/lib/types';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  systemState: SystemState;
  cycle: DeadlockCycle;
}

const NODE_RADIUS = 25;
const VIEWBOX_SIZE = 500;

interface Node {
  id: string;
  x: number;
  y: number;
  isProcess: boolean;
}

interface Edge {
  source: string;
  target: string;
  type: 'request' | 'allocation';
}

export default function RAGVisualization({ systemState, cycle }: Props) {
  const { nodes, edges } = useMemo(() => {
    const allNodeIds = [
      ...systemState.processes.map(p => p.id),
      ...systemState.resources.map(r => r.id),
    ];
    const nodeCount = allNodeIds.length;
    const graphRadius = VIEWBOX_SIZE / 2 - NODE_RADIUS - 20;
    const centerX = VIEWBOX_SIZE / 2;
    const centerY = VIEWBOX_SIZE / 2;

    const nodes: Node[] = allNodeIds.map((id, i) => {
      const angle = (i / nodeCount) * 2 * Math.PI - Math.PI / 2;
      return {
        id,
        x: centerX + graphRadius * Math.cos(angle),
        y: centerY + graphRadius * Math.sin(angle),
        isProcess: systemState.processes.some(p => p.id === id),
      };
    });

    const edges: Edge[] = [];
    systemState.processes.forEach(p => {
      Object.keys(p.requested).forEach(rId => {
        if (p.requested[rId] > 0) {
          edges.push({ source: p.id, target: rId, type: 'request' });
        }
      });
      Object.keys(p.allocated).forEach(rId => {
        if (p.allocated[rId] > 0) {
          edges.push({ source: rId, target: p.id, type: 'allocation' });
        }
      });
    });

    return { nodes, edges };
  }, [systemState]);

  const nodeMap = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  const cycleSet = new Set(cycle);

  const getLineEnd = (sourceNode: Node, targetNode: Node) => {
    const dx = targetNode.x - sourceNode.x;
    const dy = targetNode.y - sourceNode.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) return { x: targetNode.x, y: targetNode.y };

    const ratio = (dist - (NODE_RADIUS + 2)) / dist;
    const x = sourceNode.x + dx * ratio;
    const y = sourceNode.y + dy * ratio;
    return { x, y };
  };

  return (
    <div className="h-[350px] w-full overflow-hidden rounded-lg border border-border bg-background/20 p-1 flex items-center justify-center">
      <svg viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`} className="max-h-full max-w-full">
        <defs>
          <marker
            id="arrowhead-request"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--primary))" />
          </marker>
           <marker
            id="arrowhead-allocation"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--accent))" />
          </marker>
          <marker
            id="arrowhead-deadlock"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--destructive))" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const sourceNode = nodeMap.get(edge.source);
          const targetNode = nodeMap.get(edge.target);
          if (!sourceNode || !targetNode) return null;
          
          const isCycleEdge = cycleSet.has(sourceNode.id) && cycleSet.has(targetNode.id);
          const lineEnd = getLineEnd(sourceNode, targetNode);

          const colorClass = isCycleEdge
            ? 'stroke-destructive'
            : edge.type === 'request'
            ? 'stroke-primary'
            : 'stroke-accent';
          
          const marker = isCycleEdge 
            ? 'url(#arrowhead-deadlock)'
            : edge.type === 'request'
            ? 'url(#arrowhead-request)'
            : 'url(#arrowhead-allocation)';
            
          return (
            <line
              key={`${edge.source}-${edge.target}`}
              x1={sourceNode.x}
              y1={sourceNode.y}
              x2={lineEnd.x}
              y2={lineEnd.y}
              className={cn('stroke-[2] transition-all', colorClass)}
              markerEnd={marker}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const isCycleNode = cycleSet.has(node.id);
          const fillClass = node.isProcess ? 'fill-secondary' : 'fill-muted';
          const strokeClass = isCycleNode
            ? 'stroke-destructive stroke-[3]'
            : 'stroke-border stroke-2';

          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              {node.isProcess ? (
                 <circle
                    r={NODE_RADIUS}
                    className={cn('transition-all', fillClass, strokeClass)}
                 />
              ) : (
                <rect
                    x={-NODE_RADIUS * 0.8}
                    y={-NODE_RADIUS * 0.8}
                    width={NODE_RADIUS * 1.6}
                    height={NODE_RADIUS * 1.6}
                    rx="4"
                    className={cn('transition-all', fillClass, strokeClass)}
                />
              )}
              <text
                textAnchor="middle"
                dy=".3em"
                className={cn('fill-foreground font-code font-semibold', isCycleNode && 'fill-destructive-foreground')}
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

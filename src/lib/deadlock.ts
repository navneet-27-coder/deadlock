import type { SystemState, DeadlockDetectionResult, DeadlockCycle } from './types';

type Graph = Map<string, string[]>;

export function detectCycle(systemState: SystemState): DeadlockDetectionResult {
  const { processes, resources } = systemState;
  const graph: Graph = new Map();
  const nodes = new Set<string>();

  // Initialize graph with all nodes (processes and resources)
  processes.forEach(p => {
    nodes.add(p.id);
    graph.set(p.id, []);
  });
  resources.forEach(r => {
    nodes.add(r.id);
    graph.set(r.id, []);
  });

  // Build the graph from allocations and requests
  // Add edge from process to resource if requested
  processes.forEach(p => {
    Object.keys(p.requested).forEach(rId => {
      if (p.requested[rId] > 0) {
        if (!graph.has(p.id)) graph.set(p.id, []);
        graph.get(p.id)!.push(rId);
      }
    });
  });

  // Add edge from resource to process if allocated
  const allocatedTo: Record<string, string[]> = {};
  processes.forEach(p => {
    Object.keys(p.allocated).forEach(rId => {
      if (p.allocated[rId] > 0) {
        if (!allocatedTo[rId]) allocatedTo[rId] = [];
        allocatedTo[rId].push(p.id);
      }
    });
  });

  Object.keys(allocatedTo).forEach(rId => {
    if (!graph.has(rId)) graph.set(rId, []);
    graph.get(rId)!.push(...allocatedTo[rId]);
  });
  
  const visiting = new Set<string>(); // Gray set
  const visited = new Set<string>(); // Black set
  const path: DeadlockCycle = [];

  for (const node of nodes) {
    if (!visited.has(node)) {
      if (dfs(node, graph, visiting, visited, path)) {
        // Cycle found, extract it from the path
        const cycleStartIndex = path.lastIndexOf(path[path.length - 1]);
        const cycle = path.slice(cycleStartIndex, path.length - 1);
        return { deadlock: true, cycle };
      }
    }
  }

  return { deadlock: false, cycle: [] };
}

function dfs(node: string, graph: Graph, visiting: Set<string>, visited: Set<string>, path: DeadlockCycle): boolean {
  visiting.add(node);
  path.push(node);

  const neighbors = graph.get(node) || [];
  for (const neighbor of neighbors) {
    if (visiting.has(neighbor)) {
      path.push(neighbor);
      return true; // Cycle detected
    }
    if (!visited.has(neighbor)) {
      if (dfs(neighbor, graph, visiting, visited, path)) {
        return true;
      }
    }
  }

  visiting.delete(node);
  visited.add(node);
  path.pop();
  return false;
}

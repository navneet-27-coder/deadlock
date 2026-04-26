'use server';

import { getDeadlockPreventionSuggestions, DeadlockPreventionInput } from '@/ai/flows/deadlock-prevention-suggestions';
import type { SystemState, DeadlockCycle, Process as AppProcess, Resource as AppResource, DeadlockPreventionOutput } from '@/lib/types';

// Helper to transform app state to AI input state
const transformToAiInput = (
  systemState: SystemState,
  deadlock: boolean,
  cycle: DeadlockCycle,
  availableResources: Record<string, number>
): DeadlockPreventionInput => {
  
  const aiProcesses = systemState.processes.map((p: AppProcess) => ({
    id: p.id,
    resourcesAllocated: p.allocated,
    resourcesRequested: p.requested,
  }));

  const aiResources = systemState.resources.map((r: AppResource) => ({
    id: r.id,
    totalInstances: r.instances,
    availableInstances: availableResources[r.id] ?? 0,
  }));
  
  // A simple heuristic for deadlock probability
  const deadlockProbability = deadlock ? 100 : (cycle.length > 0 ? 75 : (Object.keys(systemState.processes.reduce((acc, p) => ({...acc, ...p.requested}), {})).length * 10));

  return {
    deadlockDetected: deadlock,
    deadlockProbability: Math.min(100, deadlockProbability), // Cap at 100
    processes: aiProcesses,
    resources: aiResources,
    cyclePath: cycle.length > 0 ? cycle : undefined,
  };
};

export async function getDeadlockSuggestionsAction(
    systemState: SystemState,
    deadlock: boolean,
    cycle: DeadlockCycle,
    availableResources: Record<string, number>
): Promise<{ success: true, data: { suggestions: DeadlockPreventionOutput, probability: number } } | { success: false, error: string }> {
  try {
    const input = transformToAiInput(systemState, deadlock, cycle, availableResources);
    const result = await getDeadlockPreventionSuggestions(input);
    return { success: true, data: { suggestions: result, probability: input.deadlockProbability } };
  } catch (error) {
    console.error("AI suggestion generation failed:", error);
    return { success: false, error: 'Failed to generate AI suggestions. Please check the server logs.' };
  }
}

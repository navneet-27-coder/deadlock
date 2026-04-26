export interface Process {
  id: string;
  allocated: Record<string, number>;
  requested: Record<string, number>;
}

export interface Resource {
  id: string;
  instances: number;
}

export interface SystemState {
  processes: Process[];
  resources: Resource[];
}

export type DeadlockCycle = string[];

export interface DeadlockDetectionResult {
  deadlock: boolean;
  cycle: DeadlockCycle;
}

export interface ResolutionAction {
  action: 'terminate_process';
  processId: string;
  reason: string;
}

export interface DeadlockPreventionOutput {
  summary: string;
  suggestions: string[];
  resolutionSuggestion?: ResolutionAction;
}

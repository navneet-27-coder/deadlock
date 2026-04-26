'use client';

import { useState, useMemo, useCallback } from 'react';
import type { SystemState, DeadlockCycle, DeadlockPreventionOutput, ResolutionAction, Process } from '@/lib/types';
import { detectCycle } from '@/lib/deadlock';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import ProcessResourceManager from '@/components/dashboard/process-resource-manager';
import StatusCards from '@/components/dashboard/status-cards';
import RagVisualization from '@/components/dashboard/rag-visualization';
import SystemStateView from '@/components/dashboard/system-state-view';
import AiSuggestions from '@/components/dashboard/ai-suggestions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, GitCommitVertical, List, Shield, AlertTriangle } from 'lucide-react';

interface AiResult {
  suggestions: DeadlockPreventionOutput;
  probability: number;
}

const safeState: SystemState = {
  processes: [
    { id: 'P0', allocated: { R0: 1 }, requested: {} },
    { id: 'P1', allocated: {}, requested: { R1: 1 } },
  ],
  resources: [
    { id: 'R0', instances: 1 },
    { id: 'R1', instances: 1 },
  ],
};

const deadlockState: SystemState = {
  processes: [
    { id: 'P0', allocated: { R1: 1 }, requested: { R0: 1 } },
    { id: 'P1', allocated: { R0: 1 }, requested: { R1: 1 } },
  ],
  resources: [
    { id: 'R0', instances: 1 },
    { id: 'R1', instances: 1 },
  ],
};


export default function Home() {
  const [systemState, setSystemState] = useState<SystemState>(safeState);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);

  const { deadlock, cycle } = useMemo(() => {
    const result = detectCycle(systemState);
    return { deadlock: result.deadlock, cycle: result.cycle };
  }, [systemState]);

  const updateSystemState = useCallback((newState: SystemState) => {
    setSystemState(newState);
    setAiResult(null);
  }, []);
  
  const handleAnalysisComplete = useCallback((result: AiResult) => {
    setAiResult(result);
  }, []);

  const handleResolveDeadlock = useCallback((processId: string) => {
    const newState: SystemState = JSON.parse(JSON.stringify(systemState));
    newState.processes = newState.processes.filter((p: Process) => p.id !== processId);
    updateSystemState(newState);
  }, [systemState, updateSystemState]);

  const availableResources = useMemo(() => {
    const available: Record<string, number> = {};
    for (const resource of systemState.resources) {
      available[resource.id] = resource.instances;
    }
    for (const process of systemState.processes) {
      for (const resourceId in process.allocated) {
        available[resourceId] -= process.allocated[resourceId];
      }
    }
    return available;
  }, [systemState]);

  const deadlockProbability = useMemo(() => {
    const requestedResources = new Set<string>();
    systemState.processes.forEach(p => {
      Object.keys(p.requested).forEach(rId => {
        if (p.requested[rId] > 0) {
            requestedResources.add(rId);
        }
      });
    });
    const probability = deadlock ? 100 : (cycle.length > 0 ? 75 : (requestedResources.size * 10));
    return Math.min(100, probability);
  }, [systemState, deadlock, cycle]);

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Dashboard
          </h1>
        </div>
        <StatusCards 
          deadlock={deadlock} 
          processCount={systemState.processes.length}
          resourceCount={systemState.resources.length}
          deadlockProbability={deadlockProbability}
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="lg:col-span-4 grid gap-4">
            <Card className="glassmorphism">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium font-headline">Resource Allocation Graph</CardTitle>
                <GitCommitVertical className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <RagVisualization systemState={systemState} cycle={cycle} />
              </CardContent>
            </Card>
            <Card className="glassmorphism">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium font-headline">AI Deadlock Prevention</CardTitle>
                <BrainCircuit className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <AiSuggestions 
                  systemState={systemState} 
                  deadlock={deadlock} 
                  cycle={cycle} 
                  availableResources={availableResources} 
                  onAnalysisComplete={handleAnalysisComplete}
                  aiResult={aiResult}
                  onResolve={handleResolveDeadlock}
                />
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-3 grid gap-4">
            <Card className="glassmorphism">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium font-headline">Scenarios</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                <Button onClick={() => updateSystemState(safeState)} variant="outline" disabled={!deadlock && systemState.processes.length === 2}>
                   <Shield />
                  Safe State
                </Button>
                 <Button onClick={() => updateSystemState(deadlockState)} variant="destructive" disabled={deadlock} className="bg-destructive/80">
                   <AlertTriangle />
                  Create Deadlock
                </Button>
              </CardContent>
            </Card>
            <Card className="glassmorphism h-fit">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium font-headline">System State Manager</CardTitle>
                <List className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <ProcessResourceManager systemState={systemState} onStateChange={updateSystemState} />
              </CardContent>
            </Card>
            <SystemStateView systemState={systemState} availableResources={availableResources} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

'use client';

import { useState, useMemo, useCallback } from 'react';
import type { SystemState, DeadlockCycle, DeadlockPreventionOutput, Process } from '@/lib/types';
import { detectCycle } from '@/lib/deadlock';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import ProcessResourceManager from '@/components/dashboard/process-resource-manager';
import StatusCards from '@/components/dashboard/status-cards';
import SystemMatrix from '@/components/dashboard/system-matrix';
import SystemStateView from '@/components/dashboard/system-state-view';
import AiSuggestions from '@/components/dashboard/ai-suggestions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, GitCommitVertical, List, Shield, Share2, AlertTriangle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RAGVisualization from '@/components/dashboard/rag-visualization';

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

  const handleCreateDeadlockScenario = useCallback(() => {
    const newState: SystemState = JSON.parse(JSON.stringify(systemState));
    const numProcesses = newState.processes.length;

    if (numProcesses < 2) {
      // You need at least 2 processes to create a circular wait
      return;
    }

    // Ensure there are enough resources for the cycle
    const numResources = newState.resources.length;
    if (numProcesses > numResources) {
      for (let i = numResources; i < numProcesses; i++) {
        newState.resources.push({ id: `R${i}`, instances: 1 });
      }
    }

    // Create the circular wait condition
    newState.processes.forEach((p, i) => {
      const resourceToHoldId = newState.resources[i % newState.resources.length].id;
      const resourceToRequestId = newState.resources[(i + 1) % numProcesses].id;
      
      p.allocated = { [resourceToHoldId]: 1 };
      p.requested = { [resourceToRequestId]: 1 };
    });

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
                <Tabs defaultValue="graph" className="w-full">
                    <CardHeader className="flex-row items-center justify-center p-0 border-b">
                        <TabsList className="grid w-full grid-cols-2 bg-transparent p-0">
                             <TabsTrigger value="graph" className="py-4 text-base font-headline rounded-none data-[state=active]:bg-muted/50 data-[state=active]:shadow-none">
                                <Share2 className="mr-2 h-5 w-5" />
                                Graph
                            </TabsTrigger>
                            <TabsTrigger value="matrix" className="py-4 text-base font-headline rounded-none data-[state=active]:bg-muted/50 data-[state=active]:shadow-none">
                                <GitCommitVertical className="mr-2 h-5 w-5" />
                                Matrix
                            </TabsTrigger>
                        </TabsList>
                    </CardHeader>
                    <CardContent className="p-6">
                        <TabsContent value="graph" className="m-0">
                           <RAGVisualization systemState={systemState} cycle={cycle} />
                        </TabsContent>
                        <TabsContent value="matrix" className="m-0">
                            <SystemMatrix systemState={systemState} cycle={cycle} />
                        </TabsContent>
                    </CardContent>
                </Tabs>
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
              <CardContent className="grid grid-cols-1 gap-2">
                <Button onClick={() => updateSystemState(safeState)} variant="outline">
                   <Shield className="mr-2 h-4 w-4" />
                  Reset to Safe State
                </Button>
                <Button onClick={handleCreateDeadlockScenario} variant="outline">
                  <AlertTriangle className="mr-2 h-4 w-4 text-destructive" />
                  Create Deadlock Scenario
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

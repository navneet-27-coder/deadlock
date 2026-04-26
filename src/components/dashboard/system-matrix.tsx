'use client';

import type { SystemState, DeadlockCycle } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  systemState: SystemState;
  cycle: DeadlockCycle;
}

export default function SystemMatrix({ systemState, cycle }: Props) {
  const { processes, resources } = systemState;
  const cycleSet = new Set(cycle);

  return (
    <div className="h-[350px] w-full overflow-auto rounded-lg border border-border p-1">
      <Table className="min-w-full">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[100px] font-bold text-foreground">Process</TableHead>
            {resources.map(resource => (
              <TableHead 
                key={resource.id} 
                className={cn(
                  "text-center font-bold",
                  cycleSet.has(resource.id) && "text-destructive"
                )}
              >
                {resource.id}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {processes.map(process => (
            <TableRow 
              key={process.id}
              className={cn(
                "hover:bg-muted/30",
                cycleSet.has(process.id) && "bg-destructive/10 hover:bg-destructive/20"
              )}
            >
              <TableCell 
                className={cn(
                  "font-bold font-code text-foreground",
                  cycleSet.has(process.id) && "text-destructive"
                )}
              >
                {process.id}
              </TableCell>
              {resources.map(resource => {
                const allocation = process.allocated[resource.id];
                const request = process.requested[resource.id];
                
                const isCycleEdgeAllocated = cycleSet.has(resource.id) && cycleSet.has(process.id) && cycle.indexOf(process.id) === (cycle.indexOf(resource.id) + 1) % cycle.length;
                const isCycleEdgeRequested = cycleSet.has(process.id) && cycleSet.has(resource.id) && cycle.indexOf(resource.id) === (cycle.indexOf(process.id) + 1) % cycle.length;


                return (
                  <TableCell key={resource.id} className="text-center">
                    <div className="flex flex-col items-center justify-center gap-1">
                      {allocation > 0 && (
                        <Badge
                          variant={isCycleEdgeAllocated ? 'destructive' : 'secondary'}
                          className={cn(
                            "flex items-center gap-1 w-20 justify-center",
                            !isCycleEdgeAllocated && "bg-accent/20 text-accent border-accent/30"
                          )}
                        >
                          <Check className="h-3 w-3" />
                          <span>Allocated: {allocation}</span>
                        </Badge>
                      )}
                      {request > 0 && (
                        <Badge
                          variant={isCycleEdgeRequested ? 'destructive' : 'secondary'}
                           className={cn(
                            "flex items-center gap-1 w-20 justify-center",
                            !isCycleEdgeRequested && "bg-primary/20 text-primary-foreground border-primary/30"
                          )}
                        >
                          <ArrowRight className="h-3 w-3" />
                           <span>Requests: {request}</span>
                        </Badge>
                      )}
                      {!allocation && !request && <span className="text-muted-foreground/50">-</span>}
                    </div>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

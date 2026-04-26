import DashboardLayout from "@/components/dashboard/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, ListChecks, ShieldAlert, GitCommitVertical } from "lucide-react";

export default function LearnPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline flex items-center gap-3">
            <Lightbulb className="h-8 w-8" />
            Learn About Deadlocks
          </h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <GitCommitVertical /> What is a Deadlock?
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-4">
              <p>
                In an operating system, a deadlock occurs when a process or thread enters a waiting state because a requested system resource is held by another waiting process, which in turn is waiting for another resource held by another waiting process.
              </p>
              <p>
                If a process is unable to change its state indefinitely because the resources requested by it are being used by another waiting process, then the system is said to be in a deadlock.
              </p>
            </CardContent>
          </Card>
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <ListChecks /> Necessary Conditions
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <ul className="space-y-3 list-disc list-outside pl-5">
                <li>
                  <strong className="text-foreground">Mutual Exclusion:</strong> At least one resource must be held in a non-shareable mode.
                </li>
                <li>
                  <strong className="text-foreground">Hold and Wait:</strong> A process must be holding at least one resource and waiting to acquire additional resources held by other processes.
                </li>
                <li>
                  <strong className="text-foreground">No Preemption:</strong> A resource can be released only voluntarily by the process holding it, after that process has completed its task.
                </li>
                <li>
                  <strong className="text-foreground">Circular Wait:</strong> A set of waiting processes {'{P0, P1, ..., Pn}'} must exist such that P0 is waiting for a resource held by P1, P1 is waiting for a resource held by P2, ..., Pn-1 is waiting for a resource held by Pn, and Pn is waiting for a resource held by P0.
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="glassmorphism col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <ShieldAlert /> Prevention & Avoidance
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-4">
               <p>
                Deadlock prevention and avoidance are key strategies to ensure system stability. This AI tool assists by analyzing the Resource Allocation Graph (RAG) to detect potential and existing circular wait conditions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-foreground">Prevention</h4>
                  <p>Involves designing the system to exclude at least one of the four necessary conditions, making deadlocks structurally impossible.</p>
                </div>
                 <div>
                  <h4 className="font-semibold text-foreground">Avoidance</h4>
                  <p>Requires the system to have advance information about the resources a process will need for its lifetime. The system can then decide to grant requests or make processes wait based on whether the allocation could lead to a deadlock. The Banker's Algorithm is a classic example.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

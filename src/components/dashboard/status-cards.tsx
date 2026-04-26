import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, ShieldCheck, Cpu, Database, Activity } from "lucide-react"

interface StatusCardsProps {
  deadlock: boolean;
  processCount: number;
  resourceCount: number;
  deadlockProbability: number | null;
}

export default function StatusCards({ deadlock, processCount, resourceCount, deadlockProbability }: StatusCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="glassmorphism">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Deadlock Status</CardTitle>
          {deadlock ? (
             <AlertTriangle className="h-4 w-4 text-destructive" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${deadlock ? 'text-destructive' : 'text-emerald-500'}`}>
            {deadlock ? 'DEADLOCK' : 'System Safe'}
          </div>
          <p className="text-xs text-muted-foreground">
            {deadlock ? 'A circular wait condition was found.' : 'No deadlocks are currently detected.'}
          </p>
        </CardContent>
      </Card>
      <Card className="glassmorphism">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Processes</CardTitle>
          <Cpu className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{processCount}</div>
          <p className="text-xs text-muted-foreground">Processes currently being monitored.</p>
        </CardContent>
      </Card>
      <Card className="glassmorphism">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monitored Resources</CardTitle>
          <Database className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{resourceCount}</div>
          <p className="text-xs text-muted-foreground">Total resources in the system.</p>
        </CardContent>
      </Card>
       <Card className="glassmorphism">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Deadlock Probability</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{deadlockProbability !== null ? `${deadlockProbability}%` : '-- %'}</div>
          <p className="text-xs text-muted-foreground">AI-predicted chance of deadlock.</p>
        </CardContent>
      </Card>
    </div>
  )
}

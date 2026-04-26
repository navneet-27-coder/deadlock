import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, ShieldCheck } from "lucide-react"

interface StatusCardsProps {
  deadlock: boolean;
}

export default function StatusCards({ deadlock }: StatusCardsProps) {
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
            {deadlock ? 'DEADLOCK DETECTED' : 'System Safe'}
          </div>
          <p className="text-xs text-muted-foreground">
            {deadlock ? 'A circular wait condition was found.' : 'No deadlocks currently in the system.'}
          </p>
        </CardContent>
      </Card>
      {/* Placeholder for other cards */}
       <Card className="glassmorphism">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Prediction Probability</CardTitle>
          <div className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">-- %</div>
          <p className="text-xs text-muted-foreground">AI prediction result will appear here</p>
        </CardContent>
      </Card>
    </div>
  )
}

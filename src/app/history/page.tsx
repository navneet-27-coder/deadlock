import DashboardLayout from "@/components/dashboard/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { History, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HistoryPage() {
  const deadlockHistory = [
    { id: "DL-001", timestamp: "2024-05-20 10:30:15", cycle: ["P0", "R1", "P1", "R0"], processes: 2, resources: 2, status: "Resolved" },
    { id: "DL-002", timestamp: "2024-05-19 14:05:00", cycle: ["P2", "R2", "P3", "R3"], processes: 2, resources: 2, status: "Resolved" },
    { id: "DL-003", timestamp: "2024-05-21 09:00:00", cycle: ["P0", "R1", "P1", "R0", "P2", "R2"], processes: 3, resources: 3, status: "Active" },
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline flex items-center gap-3">
            <History className="h-8 w-8" />
            Deadlock History
          </h1>
        </div>
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Past Deadlock Incidents</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Incident ID</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Involved Cycle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deadlockHistory.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium font-code">{entry.id}</TableCell>
                    <TableCell>{entry.timestamp}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {entry.cycle.map(node => (
                          <Badge key={node} variant={entry.status === 'Active' ? 'destructive' : 'secondary'} className="font-code">
                            {node}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                       <Badge variant={entry.status === 'Active' ? 'destructive' : 'default'} className={entry.status !== 'Active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : ''}>
                        {entry.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Details</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

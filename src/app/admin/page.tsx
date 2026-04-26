import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Upload, HardDrive } from "lucide-react";
import DashboardLayout from "@/components/dashboard/dashboard-layout";

export default function AdminPage() {
  const datasets = [
    { name: "synthetic_data_v1.csv", size: "15.2 MB", lastModified: "2024-05-20" },
    { name: "real_world_scenarios.csv", size: "8.7 MB", lastModified: "2024-05-18" },
    { name: "high_contention_set.json", size: "2.1 MB", lastModified: "2024-05-15" },
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Admin Panel
          </h1>
        </div>
        
        <div className="grid gap-4 md:grid-cols-1">
          <Card className="glassmorphism">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-medium font-headline flex items-center gap-2">
                <HardDrive className="h-5 w-5" />
                Dataset Management
              </CardTitle>
              <Button>
                <Upload className="h-4 w-4 mr-2" />
                Upload Dataset
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File Name</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {datasets.map((dataset) => (
                    <TableRow key={dataset.name}>
                      <TableCell className="font-medium font-code">{dataset.name}</TableCell>
                      <TableCell>{dataset.size}</TableCell>
                      <TableCell>{dataset.lastModified}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">Manage</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-lg font-medium font-headline">System Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-background/50 rounded-md p-4 font-code text-sm text-muted-foreground overflow-y-auto">
                <p>[{new Date().toISOString()}] INFO: System initialized.</p>
                <p>[{new Date(Date.now() - 2000).toISOString()}] INFO: Admin panel accessed by user: admin.</p>
                <p>[{new Date(Date.now() - 5000).toISOString()}] WARN: High resource contention detected on R1.</p>
                <p>[{new Date(Date.now() - 10000).toISOString()}] INFO: AI suggestion requested for current state.</p>
                 <p>[{new Date(Date.now() - 12000).toISOString()}] CRITICAL: Deadlock detected involving P0, P1.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

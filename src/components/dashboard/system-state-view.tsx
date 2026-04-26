import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { SystemState } from "@/lib/types"
import { Cpu, Database, Server } from "lucide-react"

interface Props {
  systemState: SystemState;
  availableResources: Record<string, number>;
}

export default function SystemStateView({ systemState, availableResources }: Props) {
  return (
    <Card className="glassmorphism">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg"><Server className="h-4 w-4" />Current State</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold mb-2 flex items-center gap-2"><Database className="h-4 w-4" />Resources</h3>
          <ScrollArea className="h-32">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Available</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {systemState.resources.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium font-code">{r.id}</TableCell>
                    <TableCell>{r.instances}</TableCell>
                    <TableCell>{availableResources[r.id] ?? 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
        <div>
          <h3 className="font-semibold mb-2 flex items-center gap-2"><Cpu className="h-4 w-4" />Processes</h3>
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {systemState.processes.map(p => (
                <div key={p.id} className="p-3 rounded-md border border-border/50 bg-background/30">
                  <p className="font-semibold font-code">{p.id}</p>
                  <div className="text-xs space-y-1 mt-1">
                    <div>
                      <span className="text-muted-foreground">Allocated: </span>
                      {Object.keys(p.allocated).length > 0 ? (
                        Object.entries(p.allocated).map(([res, count]) => (
                          <Badge key={res} variant="secondary" className="mr-1">{`${count}x ${res}`}</Badge>
                        ))
                      ) : <span className="text-muted-foreground/70">None</span>}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Requested: </span>
                      {Object.keys(p.requested).length > 0 ? (
                        Object.entries(p.requested).map(([res, count]) => (
                          <Badge key={res} variant="outline" className="mr-1 border-accent/50 text-accent">{`${count}x ${res}`}</Badge>
                        ))
                      ) : <span className="text-muted-foreground/70">None</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  )
}

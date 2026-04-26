'use client';
import type { SystemState, Process, Resource } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Minus, Cpu, Database, Save, GitCommitHorizontal, X } from 'lucide-react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect } from 'react';

import { Form } from '@/components/ui/form';

const processSchema = z.object({
  id: z.string().min(1, "ID is required"),
  allocated: z.array(z.object({ id: z.string(), value: z.number().min(0) })),
  requested: z.array(z.object({ id: z.string(), value: z.number().min(0) })),
});

const resourceSchema = z.object({
  id: z.string().min(1, "ID is required"),
  instances: z.number().min(1, "Must have at least 1 instance"),
});

const formSchema = z.object({
  processes: z.array(processSchema),
  resources: z.array(resourceSchema),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  systemState: SystemState;
  onStateChange: (newState: SystemState) => void;
}

const transformToFormData = (systemState: SystemState): FormValues => ({
  processes: systemState.processes.map(p => ({
    id: p.id,
    allocated: Object.entries(p.allocated).map(([id, value]) => ({ id, value })),
    requested: Object.entries(p.requested).map(([id, value]) => ({ id, value })),
  })),
  resources: systemState.resources,
});

const transformToSystemState = (formData: FormValues): SystemState => ({
  processes: formData.processes.map(p => ({
    id: p.id,
    allocated: p.allocated.reduce((acc, curr) => (curr.id && curr.value > 0 ? { ...acc, [curr.id]: curr.value } : acc), {} as Record<string, number>),
    requested: p.requested.reduce((acc, curr) => (curr.id && curr.value > 0 ? { ...acc, [curr.id]: curr.value } : acc), {} as Record<string, number>),
  })),
  resources: formData.resources,
});

export default function ProcessResourceManager({ systemState, onStateChange }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: transformToFormData(systemState),
  });

  useEffect(() => {
    form.reset(transformToFormData(systemState));
  }, [systemState, form]);

  const { fields: resourceFields, append: appendResource, remove: removeResource } = useFieldArray({
    control: form.control,
    name: "resources",
  });

  const { fields: processFields, append: appendProcess, remove: removeProcess } = useFieldArray({
    control: form.control,
    name: "processes",
  });

  const onSubmit = (data: FormValues) => {
    onStateChange(transformToSystemState(data));
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <h3 className="text-md font-medium mb-2 flex items-center gap-2"><Database className="h-4 w-4" /> Resources</h3>
          <div className="space-y-2">
            {resourceFields.map((field, index) => (
              <Card key={field.id} className="p-2 bg-background/50">
                <CardContent className="p-2">
                  <div className="flex items-center gap-2">
                    <Controller name={`resources.${index}.id`} control={form.control} render={({ field }) => <Input placeholder="ID" {...field} className="h-8" />} />
                    <Controller name={`resources.${index}.instances`} control={form.control} render={({ field }) => <Input type="number" placeholder="Instances" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} className="h-8 w-24" />} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeResource(index)} className="h-8 w-8 text-muted-foreground"><X className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => appendResource({ id: `R${resourceFields.length}`, instances: 1 })} className="w-full"><Plus className="h-4 w-4 mr-2" />Add Resource</Button>
          </div>
        </div>

        <div>
          <h3 className="text-md font-medium mb-2 flex items-center gap-2"><Cpu className="h-4 w-4" /> Processes</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {processFields.map((field, index) => (
              <ProcessItem key={field.id} form={form} processIndex={index} removeProcess={removeProcess} availableResources={systemState.resources} />
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => appendProcess({ id: `P${processFields.length}`, allocated: [], requested: [] })} className="w-full mt-2"><Plus className="h-4 w-4 mr-2" />Add Process</Button>
        </div>

        <Button type="submit" className="w-full bg-primary hover:bg-primary/90"><Save className="h-4 w-4 mr-2" /> Apply Changes</Button>
      </form>
    </Form>
  );
}

function ProcessItem({ form, processIndex, removeProcess, availableResources }: { form: any, processIndex: number, removeProcess: (index: number) => void, availableResources: Resource[] }) {
    const { fields: allocatedFields, append: appendAllocated, remove: removeAllocated } = useFieldArray({ control: form.control, name: `processes.${processIndex}.allocated` });
    const { fields: requestedFields, append: appendRequested, remove: removeRequested } = useFieldArray({ control: form.control, name: `processes.${processIndex}.requested` });
    
    return (
        <Card className="p-2 bg-background/50">
            <CardContent className="p-2 space-y-2">
                <div className="flex items-center gap-2">
                    <Controller name={`processes.${processIndex}.id`} control={form.control} render={({ field }) => <Input placeholder="ID" {...field} className="h-8 font-semibold" />} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeProcess(processIndex)} className="h-8 w-8 text-muted-foreground"><X className="h-4 w-4" /></Button>
                </div>
                <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><GitCommitHorizontal className="h-3 w-3" /> Allocated</p>
                    {allocatedFields.map((field, i) => <ResourceLinkItem key={field.id} form={form} name={`processes.${processIndex}.allocated.${i}`} remove={removeAllocated} index={i} availableResources={availableResources} />)}
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs" onClick={() => appendAllocated({ id: '', value: 1 })}><Plus className="h-3 w-3 mr-1" /> Add</Button>
                </div>
                <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><GitCommitHorizontal className="h-3 w-3" /> Requested</p>
                    {requestedFields.map((field, i) => <ResourceLinkItem key={field.id} form={form} name={`processes.${processIndex}.requested.${i}`} remove={removeRequested} index={i} availableResources={availableResources} />)}
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs" onClick={() => appendRequested({ id: '', value: 1 })}><Plus className="h-3 w-3 mr-1" /> Add</Button>
                </div>
            </CardContent>
        </Card>
    );
}

function ResourceLinkItem({ form, name, remove, index, availableResources }: { form: any, name: string, remove: (index: number) => void, index: number, availableResources: Resource[] }) {
    return (
        <div className="flex items-center gap-1 pl-4">
            <Controller
                name={`${name}.id`}
                control={form.control}
                render={({ field }) => (
                    <select {...field} className="h-7 text-xs bg-input border-border rounded-md px-2">
                        <option value="">Select Res</option>
                        {availableResources.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
                    </select>
                )}
            />
            <Controller name={`${name}.value`} control={form.control} render={({ field }) => <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} className="h-7 text-xs w-16" />} />
            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="h-6 w-6 text-muted-foreground"><Minus className="h-3 w-3" /></Button>
        </div>
    );
}

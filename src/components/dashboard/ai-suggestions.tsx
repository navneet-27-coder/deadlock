'use client';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, ServerCrash, ShieldAlert } from 'lucide-react';
import { getDeadlockSuggestionsAction } from '@/app/actions';
import type { SystemState, DeadlockCycle } from '@/lib/types';
import { DeadlockPreventionOutput } from '@/ai/flows/deadlock-prevention-suggestions';

interface Props {
  systemState: SystemState;
  deadlock: boolean;
  cycle: DeadlockCycle;
  availableResources: Record<string, number>;
}

export default function AiSuggestions({ systemState, deadlock, cycle, availableResources }: Props) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<DeadlockPreventionOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetSuggestions = () => {
    startTransition(async () => {
      setError(null);
      setResult(null);
      const res = await getDeadlockSuggestionsAction(systemState, deadlock, cycle, availableResources);
      if (res.success) {
        setResult(res.data);
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <div className="space-y-4">
      <Button onClick={handleGetSuggestions} disabled={isPending} className="w-full">
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        {isPending ? 'Analyzing...' : 'Generate AI Suggestions'}
      </Button>

      {error && (
        <div className="p-4 rounded-lg border bg-destructive/10 text-destructive border-destructive/50 flex items-center gap-3">
          <ServerCrash className="h-5 w-5" />
          <div>
            <p className="font-semibold">Analysis Failed</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {result && (
         <div className="p-4 rounded-lg border bg-primary/10 text-primary-foreground border-primary/20 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 mt-1 text-primary shrink-0" />
          <div className="space-y-3">
            <div>
              <p className="font-semibold font-headline">AI Analysis Summary</p>
              <p className="text-sm text-muted-foreground">{result.summary}</p>
            </div>
            <div>
              <p className="font-semibold font-headline">Prevention Suggestions</p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mt-1">
                {result.suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

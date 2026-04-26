'use client';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, ServerCrash, ShieldAlert, Zap } from 'lucide-react';
import { getDeadlockSuggestionsAction } from '@/app/actions';
import type { SystemState, DeadlockCycle, DeadlockPreventionOutput, ResolutionAction } from '@/lib/types';

interface AiResult {
  suggestions: DeadlockPreventionOutput;
  probability: number;
}

interface Props {
  systemState: SystemState;
  deadlock: boolean;
  cycle: DeadlockCycle;
  availableResources: Record<string, number>;
  onAnalysisComplete: (result: AiResult) => void;
  aiResult: AiResult | null;
  onResolve: (processId: string) => void;
}

export default function AiSuggestions({ systemState, deadlock, cycle, availableResources, onAnalysisComplete, aiResult, onResolve }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleGetSuggestions = () => {
    startTransition(async () => {
      setError(null);
      const res = await getDeadlockSuggestionsAction(systemState, deadlock, cycle, availableResources);
      if (res.success) {
        onAnalysisComplete(res.data);
      } else {
        setError(res.error);
      }
    });
  };
  
  const resolution = aiResult?.suggestions.resolutionSuggestion;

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

      {aiResult && !resolution && (
         <div className="p-4 rounded-lg border bg-primary/10 text-primary-foreground border-primary/20 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 mt-1 text-primary shrink-0" />
          <div className="space-y-3">
            <div>
              <p className="font-semibold font-headline">AI Analysis Summary</p>
              <p className="text-sm text-muted-foreground">{aiResult.suggestions.summary}</p>
            </div>
            <div>
              <p className="font-semibold font-headline">Prevention Suggestions</p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mt-1">
                {aiResult.suggestions.suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {resolution && (
        <div className="p-4 rounded-lg border bg-destructive/10 text-destructive border-destructive/50 flex flex-col gap-3">
            <div className="flex items-start gap-3">
                 <Zap className="h-5 w-5 mt-1 shrink-0" />
                <div className="space-y-1">
                    <p className="font-semibold font-headline">AI Resolution Suggestion</p>
                    <p className="text-sm">{resolution.reason}</p>
                </div>
            </div>
            <Button 
                onClick={() => onResolve(resolution.processId)} 
                variant="destructive" 
                className="w-full"
            >
                <Zap className="mr-2 h-4 w-4" />
                Apply: Terminate Process {resolution.processId}
            </Button>
        </div>
      )}
    </div>
  );
}

'use server';
/**
 * @fileOverview This file implements a Genkit flow to generate intelligent, context-aware suggestions for preventing and resolving deadlocks.
 *
 * - getDeadlockPreventionSuggestions - A function that handles generating deadlock prevention suggestions.
 * - DeadlockPreventionInput - The input type for the getDeadlockPreventionSuggestions function.
 * - DeadlockPreventionOutput - The return type for the getDeadlockPreventionSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResourceSchema = z.object({
  id: z.string().describe('The unique identifier of the resource (e.g., R1).'),
  totalInstances: z.number().describe('The total number of instances of this resource type.'),
  availableInstances: z
    .number()
    .describe('The number of available instances of this resource type.'),
});

const ProcessSchema = z.object({
  id: z.string().describe('The unique identifier of the process (e.g., P1).'),
  resourcesAllocated: z
    .record(z.string(), z.number())
    .describe('A map of resource IDs to the number of instances allocated to this process.'),
  resourcesRequested: z
    .record(z.string(), z.number())
    .describe('A map of resource IDs to the number of instances requested by this process.'),
});

const DeadlockPreventionInputSchema = z.object({
  deadlockDetected: z
    .boolean()
    .describe('True if a deadlock is currently detected in the system.'),
  deadlockProbability: z
    .number()
    .min(0)
    .max(100)
    .describe('The predicted probability (0-100%) of a future deadlock occurrence.'),
  processes: z
    .array(ProcessSchema)
    .describe('A list of all active processes and their resource states.'),
  resources: z
    .array(ResourceSchema)
    .describe('A list of all system resources and their instance counts.'),
  cyclePath: z
    .array(z.string())
    .optional()
    .describe('If a deadlock is detected, the ordered path of nodes forming the cycle.'),
});
export type DeadlockPreventionInput = z.infer<typeof DeadlockPreventionInputSchema>;

const ResolutionSuggestionSchema = z.object({
    action: z.literal('terminate_process').describe("The only supported action is to terminate a process."),
    processId: z.string().describe("The ID of the process to terminate."),
    reason: z.string().describe("A brief justification for choosing this specific process to terminate.")
}).describe("A specific action to resolve a detected deadlock. This should only be provided if a deadlock is detected.");


const DeadlockPreventionOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the deadlock prevention suggestions.'),
  suggestions: z
    .array(z.string())
    .describe('A list of intelligent, context-aware suggestions for preventing deadlocks.'),
  resolutionSuggestion: ResolutionSuggestionSchema.optional(),
});
export type DeadlockPreventionOutput = z.infer<typeof DeadlockPreventionOutputSchema>;

export async function getDeadlockPreventionSuggestions(
  input: DeadlockPreventionInput
): Promise<DeadlockPreventionOutput> {
  return deadlockPreventionSuggestionsFlow(input);
}

const deadlockPreventionPrompt = ai.definePrompt({
  name: 'deadlockPreventionPrompt',
  input: {schema: DeadlockPreventionInputSchema},
  output: {schema: DeadlockPreventionOutputSchema},
  prompt: `You are an expert system administrator specializing in operating system resource management and deadlock prevention.

Your task is to analyze the provided system state and generate intelligent, context-aware suggestions for preventing deadlocks.

System State:
Deadlock Detected: {{{deadlockDetected}}}
Deadlock Probability: {{{deadlockProbability}}}%

Processes:
{{#each processes}}- ID: {{{this.id}}}, Allocated: {{{json this.resourcesAllocated}}}, Requested: {{{json this.resourcesRequested}}}
{{/each}}

Resources:
{{#each resources}}- ID: {{{this.id}}}, Total: {{{this.totalInstances}}}, Available: {{{this.availableInstances}}}
{{/each}}

{{#if cyclePath}}
Detected Deadlock Cycle: {{{json cyclePath}}}
{{/if}}

Based on this information, provide a summary and a list of actionable prevention suggestions.

IMPORTANT: If a deadlock is detected (deadlockDetected is true), you MUST also provide a 'resolutionSuggestion' by recommending a process to terminate to break the cycle. Choose a process from the cyclePath. Provide the processId and a brief 'reason' for your choice (e.g., "Terminating P1 is effective as it's part of the circular wait.").

Output your response in the following JSON format as described by the output schema.`,
});

const deadlockPreventionSuggestionsFlow = ai.defineFlow(
  {
    name: 'deadlockPreventionSuggestionsFlow',
    inputSchema: DeadlockPreventionInputSchema,
    outputSchema: DeadlockPreventionOutputSchema,
  },
  async input => {
    const {output} = await deadlockPreventionPrompt(input);
    if (!output) {
      throw new Error('Failed to generate deadlock prevention suggestions.');
    }
    return output;
  }
);

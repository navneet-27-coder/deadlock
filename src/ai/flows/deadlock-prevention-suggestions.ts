'use server';
/**
 * @fileOverview This file implements a Genkit flow to generate intelligent, context-aware suggestions for preventing deadlocks.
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

const DeadlockPreventionOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the deadlock prevention suggestions.'),
  suggestions: z
    .array(z.string())
    .describe('A list of intelligent, context-aware suggestions for preventing deadlocks.'),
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

Your task is to analyze the provided system state and generate intelligent, context-aware suggestions for preventing deadlocks. Consider both immediate deadlock detection and future probability.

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

Based on this information, provide a summary and a list of actionable prevention suggestions. Focus on strategies like resource preemption, resource ordering, deadlock avoidance algorithms (e.g., Banker's algorithm concepts), and careful resource allocation. Prioritize suggestions that are practical and directly address the described state.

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

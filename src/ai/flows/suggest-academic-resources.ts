'use server';

/**
 * @fileOverview Analyzes the student's SGPA and CGPA and suggests relevant on-campus academic resources.
 *
 * - suggestAcademicResources - A function that handles the suggestion of academic resources.
 * - SuggestAcademicResourcesInput - The input type for the suggestAcademicResources function.
 * - SuggestAcademicResourcesOutput - The return type for the suggestAcademicResources function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAcademicResourcesInputSchema = z.object({
  sgpa: z.number().describe('The student’s Semester Grade Point Average.'),
  cgpa: z.number().describe('The student’s Cumulative Grade Point Average.'),
});
export type SuggestAcademicResourcesInput = z.infer<
  typeof SuggestAcademicResourcesInputSchema
>;

const SuggestAcademicResourcesOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'A list of suggested on-campus academic resources to help the student improve their grades.'
    ),
});
export type SuggestAcademicResourcesOutput = z.infer<
  typeof SuggestAcademicResourcesOutputSchema
>;

export async function suggestAcademicResources(
  input: SuggestAcademicResourcesInput
): Promise<SuggestAcademicResourcesOutput> {
  return suggestAcademicResourcesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAcademicResourcesPrompt',
  input: {schema: SuggestAcademicResourcesInputSchema},
  output: {schema: SuggestAcademicResourcesOutputSchema},
  prompt: `You are an academic advisor at a university. The university uses a 4-point grading scale.

You will analyze the student's SGPA and CGPA to provide recommendations for resources that might improve their grades. 

If either the SGPA or CGPA is below 2.0, suggest on-campus resources such as tutoring services, writing centers, or study groups.

SGPA: {{{sgpa}}}
CGPA: {{{cgpa}}}`,
});

const suggestAcademicResourcesFlow = ai.defineFlow(
  {
    name: 'suggestAcademicResourcesFlow',
    inputSchema: SuggestAcademicResourcesInputSchema,
    outputSchema: SuggestAcademicResourcesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

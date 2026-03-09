'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating AI-powered remediation recommendations
 * for simulated machine failure scenarios in a factory setting.
 *
 * - aiRemediationRecommendations - A function that triggers the AI to generate recommendations.
 * - AiRemediationRecommendationsInput - The input type for the aiRemediationRecommendations function.
 * - AiRemediationRecommendationsOutput - The return type for the aiRemediationRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Zod schema for the input of the AI remediation recommendations flow.
 * It describes the failure scenario for which recommendations are needed.
 */
const AiRemediationRecommendationsInputSchema = z.object({
  failureScenario: z
    .string()
    .describe('A detailed description of the simulated machine failure scenario.'),
});

/**
 * TypeScript type inferred from AiRemediationRecommendationsInputSchema.
 * Represents the input for the AI remediation recommendations flow.
 */
export type AiRemediationRecommendationsInput = z.infer<
  typeof AiRemediationRecommendationsInputSchema
>;

/**
 * Zod schema for the output of the AI remediation recommendations flow.
 * It contains the AI-generated textual recommendations.
 */
const AiRemediationRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe('AI-generated textual recommendations for the given failure scenario.'),
});

/**
 * TypeScript type inferred from AiRemediationRecommendationsOutputSchema.
 * Represents the output of the AI remediation recommendations flow.
 */
export type AiRemediationRecommendationsOutput = z.infer<
  typeof AiRemediationRecommendationsOutputSchema
>;

/**
 * Defines a Genkit prompt for generating remediation recommendations.
 * It instructs the AI to act as an expert factory maintenance engineer.
 */
const aiRemediationRecommendationsPrompt = ai.definePrompt({
  name: 'aiRemediationRecommendationsPrompt',
  input: {schema: AiRemediationRecommendationsInputSchema},
  output: {schema: AiRemediationRecommendationsOutputSchema},
  prompt: `You are an expert factory maintenance engineer specializing in glass production machinery.
Your task is to provide detailed and actionable remediation recommendations for a given machine failure scenario.
The recommendations should be clear, concise, and prioritize safety and efficiency. Present them in a structured format, like a bulleted list or numbered steps.

Failure Scenario: {{{failureScenario}}}

Provide your recommendations below:`,
});

/**
 * Defines the Genkit flow for generating AI remediation recommendations.
 * It takes a failure scenario as input and returns AI-generated recommendations.
 */
const aiRemediationRecommendationsFlow = ai.defineFlow(
  {
    name: 'aiRemediationRecommendationsFlow',
    inputSchema: AiRemediationRecommendationsInputSchema,
    outputSchema: AiRemediationRecommendationsOutputSchema,
  },
  async input => {
    // Call the prompt with the provided failure scenario
    const {output} = await aiRemediationRecommendationsPrompt(input);

    // Ensure output is not null or undefined before returning
    if (!output) {
      throw new Error('Failed to generate remediation recommendations.');
    }
    return output;
  }
);

/**
 * Wrapper function to execute the AI remediation recommendations flow.
 * @param input The input containing the failure scenario description.
 * @returns A promise that resolves to the AI-generated remediation recommendations.
 */
export async function aiRemediationRecommendations(
  input: AiRemediationRecommendationsInput
): Promise<AiRemediationRecommendationsOutput> {
  return aiRemediationRecommendationsFlow(input);
}

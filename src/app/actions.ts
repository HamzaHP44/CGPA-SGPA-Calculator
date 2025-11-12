// @/app/actions.ts
'use server';

import { suggestAcademicResources, SuggestAcademicResourcesInput } from "@/ai/flows/suggest-academic-resources";

export async function getAiSuggestions(input: SuggestAcademicResourcesInput): Promise<string> {
  try {
    const result = await suggestAcademicResources(input);
    return result.suggestions;
  } catch (error) {
    console.error("Error getting AI suggestions:", error);
    return "Could not get AI suggestions at this time. Please try again later.";
  }
}

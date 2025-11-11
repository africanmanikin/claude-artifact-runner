import { AIIdea, GeminiResponse, OrgType } from '@/types/partnership';
import { partnershipConfig } from '@/lib/config/partnership';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent';

/**
 * Custom error class for Gemini API errors
 */
export class GeminiAPIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'GeminiAPIError';
  }
}

/**
 * Validates the API key is present
 */
function validateApiKey(apiKey: string | undefined): string {
  if (!apiKey || apiKey.trim() === '') {
    throw new GeminiAPIError(
      'Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env.local file.'
    );
  }
  return apiKey;
}

/**
 * Parses the Gemini response text into structured AIIdea objects
 */
function parseIdeas(text: string): AIIdea[] {
  const ideas = text
    .split('###')
    .map((ideaStr) => {
      if (!ideaStr.trim()) return null;

      const lines = ideaStr
        .trim()
        .split('\n')
        .filter((line) => line.trim());

      const title = lines.shift() || 'Untitled Idea';
      const outcomes = lines
        .filter((line) => line.trim().startsWith('* '))
        .map((line) => line.substring(2).trim());
      const description = lines
        .filter((line) => !line.trim().startsWith('* '))
        .join(' ');

      return { title, description, outcomes };
    })
    .filter((idea): idea is AIIdea => idea !== null);

  return ideas;
}

/**
 * Generates partnership ideas using the Gemini API
 */
export async function generatePartnershipIdeas(
  orgType: OrgType,
  challenge: string
): Promise<AIIdea[]> {
  // Validate inputs
  if (!challenge || challenge.trim().length < 10) {
    throw new GeminiAPIError(
      'Please provide a more detailed challenge (at least 10 characters).'
    );
  }

  const apiKey = validateApiKey(import.meta.env.VITE_GEMINI_API_KEY);

  // Build the system prompt dynamically from config
  const systemPrompt = `You are an expert partnership strategist for a collaboration between ${partnershipConfig.partnerOne.name} (specializing in ${partnershipConfig.partnerOne.specialization}) and ${partnershipConfig.partnerTwo.name} (specializing in ${partnershipConfig.partnerTwo.specialization}). Your goal is to generate concrete, actionable partnership initiatives.`;

  // Build the user query
  const userQuery = `Generate three distinct partnership ideas for a "${orgType}" whose primary challenge is: "${challenge}". For each idea, provide a short, compelling title, a 1-2 sentence description, and 2-3 key outcomes. IMPORTANT: Use "###" to separate each distinct idea. Within each idea, put the title, description, and each outcome on its own new line. Prefix each outcome with "* ". Do NOT use any other formatting, labels, or markdown (like "**").`;

  const requestBody = {
    contents: [{ parts: [{ text: userQuery }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
  };

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new GeminiAPIError(
        `API request failed: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    const result: GeminiResponse = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new GeminiAPIError('No content received from API.');
    }

    const ideas = parseIdeas(text);

    if (ideas.length === 0) {
      throw new GeminiAPIError('Failed to parse any ideas from the response.');
    }

    return ideas;
  } catch (error) {
    // Re-throw our custom errors
    if (error instanceof GeminiAPIError) {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new GeminiAPIError(
        'Network error: Unable to connect to Gemini API. Please check your internet connection.'
      );
    }

    // Handle unknown errors
    throw new GeminiAPIError(
      `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`
    );
  }
}

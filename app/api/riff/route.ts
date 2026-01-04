import { streamText } from 'ai';
import { getProvider } from '@/lib/ai/providers';
import { buildRiffPrompt } from '@/lib/ai/prompts';
import { riffRequestSchema } from '@/lib/security/validators';
import type { APIError } from '@/types';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    // Parse and validate request body
    const body = await req.json();
    const result = riffRequestSchema.safeParse(body);

    if (!result.success) {
      const error: APIError = {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        details: result.error.issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      };
      return Response.json(error, { status: 400 });
    }

    const { currentCode, riffInstruction, model } = result.data;

    // Get the AI provider
    const provider = getProvider(model);

    // Build the riff prompt with current code and instruction
    const systemPrompt = buildRiffPrompt(currentCode, riffInstruction);

    // Stream the response
    const response = await streamText({
      model: provider,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: riffInstruction,
        },
      ],
    });

    return response.toTextStreamResponse();
  } catch (error) {
    console.error('Riff API error:', error);

    // Handle specific errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        const apiError: APIError = {
          code: 'AUTH_ERROR',
          message: 'Invalid or missing API key for the selected model',
        };
        return Response.json(apiError, { status: 401 });
      }

      if (error.message.includes('rate limit')) {
        const apiError: APIError = {
          code: 'RATE_LIMIT',
          message: 'Rate limit exceeded. Please try again later.',
        };
        return Response.json(apiError, { status: 429 });
      }
    }

    const apiError: APIError = {
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while modifying the component',
    };
    return Response.json(apiError, { status: 500 });
  }
}

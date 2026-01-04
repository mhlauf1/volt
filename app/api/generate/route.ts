import { streamText } from 'ai';
import { getProvider } from '@/lib/ai/providers';
import { buildSystemPrompt } from '@/lib/ai/prompts';
import { generateRequestSchema } from '@/lib/security/validators';
import type { APIError } from '@/types';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      const error: APIError = {
        code: 'PARSE_ERROR',
        message: 'Failed to parse request body. Request may be too large.',
      };
      return Response.json(error, { status: 400 });
    }
    const result = generateRequestSchema.safeParse(body);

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

    const { messages, model, designTokens, image } = result.data;

    // Get the AI provider
    const provider = getProvider(model);

    // Build the system prompt with design tokens
    const systemPrompt = buildSystemPrompt(designTokens);

    // Build messages for the AI SDK
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const aiMessages: any[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // If there's an image, add it to the last user message
    if (image && aiMessages.length > 0) {
      const lastMessage = aiMessages[aiMessages.length - 1];
      if (lastMessage.role === 'user') {
        console.log('[Volt API] Adding image to message, length:', image.length);

        aiMessages[aiMessages.length - 1] = {
          role: 'user',
          content: [
            { type: 'text', text: lastMessage.content as string },
            {
              type: 'image',
              image: image, // Pass full data URL
            },
          ],
        };
      }
    }

    console.log('[Volt API] Calling streamText with', aiMessages.length, 'messages');

    // Stream the response
    try {
      const response = await streamText({
        model: provider,
        system: systemPrompt,
        messages: aiMessages,
      });

      console.log('[Volt API] streamText completed successfully');
      return response.toTextStreamResponse();
    } catch (streamError) {
      console.error('[Volt API] streamText error:', streamError);
      throw streamError;
    }
  } catch (error: unknown) {
    console.error('Generate API error:', error);

    // Log full error details for debugging
    if (error instanceof Error) {
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }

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

      if (error.message.includes('image exceeds') || error.message.includes('5 MB')) {
        const apiError: APIError = {
          code: 'IMAGE_TOO_LARGE',
          message: 'Image is too large. Please use a smaller image (max 5MB).',
        };
        return Response.json(apiError, { status: 400 });
      }
    }

    const apiError: APIError = {
      code: 'INTERNAL_ERROR',
      message: 'An error occurred while generating the component',
    };
    return Response.json(apiError, { status: 500 });
  }
}

import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitize user input by removing all HTML tags
 * Used for text that will be displayed or sent to AI
 */
export function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [] }).trim();
}

/**
 * Sanitize HTML content while preserving safe tags
 * Used for rendering user-provided HTML content
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'code', 'pre', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  });
}

/**
 * Sanitize component code for display
 * Removes potential XSS vectors while preserving code structure
 */
export function sanitizeComponentCode(code: string): string {
  // Remove script tags and event handlers
  return code
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '');
}

/**
 * Extract code blocks from markdown-style response
 */
export function extractCodeBlock(content: string): string | null {
  // Match ```tsx or ```jsx or just ``` code blocks
  const codeBlockRegex = /```(?:tsx?|jsx?)?\s*\n([\s\S]*?)```/;
  const match = content.match(codeBlockRegex);
  return match ? match[1].trim() : null;
}

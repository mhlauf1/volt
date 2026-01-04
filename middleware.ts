import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Security middleware
 * Adds security headers to all responses
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Security headers
  const securityHeaders: Record<string, string> = {
    // Prevent DNS prefetch leaking
    'X-DNS-Prefetch-Control': 'on',

    // Prevent clickjacking
    'X-Frame-Options': 'SAMEORIGIN',

    // Prevent MIME type sniffing
    'X-Content-Type-Options': 'nosniff',

    // Control referrer information
    'Referrer-Policy': 'strict-origin-when-cross-origin',

    // Restrict browser features
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',

    // XSS protection (legacy, but still useful)
    'X-XSS-Protection': '1; mode=block',
  };

  // Add HSTS only in production
  if (process.env.NODE_ENV === 'production') {
    securityHeaders['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload';
  }

  // Apply all security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

export const config = {
  // Apply to all routes except static files and images
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};

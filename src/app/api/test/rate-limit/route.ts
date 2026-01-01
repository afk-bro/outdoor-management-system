/**
 * Test Rate Limit API Route
 * GET /api/test/rate-limit - Test endpoint with low rate limit for demonstration
 *
 * This endpoint has a rate limit of 3 requests per minute to easily demonstrate
 * the 429 response with Retry-After header.
 */

import { NextRequest, NextResponse } from 'next/server';
import { rateLimitedError } from '@/lib/api/errors';

// Simple in-memory rate limiter for demonstration
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 3; // Very low limit for testing
const RATE_WINDOW = 60 * 1000; // 1 minute in ms

function checkRateLimit(clientId: string): { allowed: boolean; retryAfter?: number; remaining?: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(clientId);

  if (!existing || now > existing.resetTime) {
    // Start new window
    rateLimitStore.set(clientId, { count: 1, resetTime: now + RATE_WINDOW });
    return { allowed: true, remaining: RATE_LIMIT - 1 };
  }

  if (existing.count >= RATE_LIMIT) {
    const retryAfter = Math.ceil((existing.resetTime - now) / 1000);
    return { allowed: false, retryAfter };
  }

  existing.count++;
  return { allowed: true, remaining: RATE_LIMIT - existing.count };
}

export async function GET(request: NextRequest) {
  // Get client identifier (IP or forwarded IP)
  const clientId = request.headers.get('x-forwarded-for') ||
                   request.headers.get('x-real-ip') ||
                   'test-client';

  const rateLimit = checkRateLimit(clientId);

  if (!rateLimit.allowed) {
    return rateLimitedError(
      rateLimit.retryAfter!,
      `Rate limit exceeded. Maximum ${RATE_LIMIT} requests per minute allowed.`
    );
  }

  return NextResponse.json({
    success: true,
    message: `Request successful. ${rateLimit.remaining} requests remaining in current window.`,
    rate_limit: {
      limit: RATE_LIMIT,
      remaining: rateLimit.remaining,
      window: '1 minute'
    }
  });
}

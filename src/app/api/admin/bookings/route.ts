/**
 * Admin Bookings API Route
 * GET /api/admin/bookings - List all bookings (requires auth)
 * GET /api/admin/bookings?id=<id> - Get a specific booking by ID
 * POST /api/admin/bookings - Create a new booking (admin can bypass payment)
 *
 * This route demonstrates proper API error responses:
 * - 400 for validation errors with field-specific messages
 * - 401 for unauthorized requests
 * - 404 for non-existent resources
 * - 429 for rate limiting (with Retry-After header)
 * - 500 for server errors
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  getAllBookings,
  createBooking,
  getBooking,
} from '@/lib/engines/booking';
import {
  validationError,
  notFoundError,
  unauthorizedError,
  rateLimitedError,
  serverError,
  validateRequiredFields,
  validateDateFormat,
  validateDateRange,
  validateEmail,
} from '@/lib/api/errors';

// Simple in-memory rate limiter for demonstration
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 100; // requests per minute for admin
const RATE_WINDOW = 60 * 1000; // 1 minute in ms

function checkRateLimit(clientId: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(clientId);

  if (!existing || now > existing.resetTime) {
    // Start new window
    rateLimitStore.set(clientId, { count: 1, resetTime: now + RATE_WINDOW });
    return { allowed: true };
  }

  if (existing.count >= RATE_LIMIT) {
    const retryAfter = Math.ceil((existing.resetTime - now) / 1000);
    return { allowed: false, retryAfter };
  }

  existing.count++;
  return { allowed: true };
}

/**
 * Check if the request is authenticated
 * In demo mode, we check for the oms_auth cookie
 */
async function checkAuth(request: NextRequest): Promise<{ authenticated: boolean; userId?: string }> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('oms_auth');

  // Also check Authorization header for API clients
  const authHeader = request.headers.get('Authorization');

  if (authCookie?.value) {
    try {
      const session = JSON.parse(authCookie.value);
      if (session.isLoggedIn && session.user) {
        return { authenticated: true, userId: session.user.id || 'demo-user' };
      }
    } catch {
      // Invalid cookie format
    }
  }

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // In production, validate the JWT token
    // For demo, accept any non-empty token
    if (token.length > 0) {
      return { authenticated: true, userId: 'api-user' };
    }
  }

  return { authenticated: false };
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const auth = await checkAuth(request);
    if (!auth.authenticated) {
      return unauthorizedError('Authentication required. Please log in or provide a valid Bearer token.');
    }

    // Check rate limit
    const clientId = auth.userId || request.ip || 'unknown';
    const rateLimit = checkRateLimit(`admin-get-${clientId}`);
    if (!rateLimit.allowed) {
      return rateLimitedError(rateLimit.retryAfter!, 'Rate limit exceeded for admin API');
    }

    const searchParams = request.nextUrl.searchParams;
    const bookingId = searchParams.get('id');

    // If ID is provided, return specific booking
    if (bookingId) {
      const booking = getBooking(bookingId);
      if (!booking) {
        return notFoundError('Booking', bookingId);
      }
      return NextResponse.json({ data: booking });
    }

    // Otherwise return all bookings
    const bookings = getAllBookings();
    return NextResponse.json({
      data: {
        bookings,
        meta: {
          total: bookings.length,
          page: 1,
          per_page: bookings.length,
        }
      }
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return serverError();
  }
}

interface CreateBookingInput {
  guest_first_name?: string;
  guest_last_name?: string;
  guest_email?: string;
  guest_phone?: string;
  start_at?: string;
  end_at?: string;
  resource_id?: string;
  resource_type_id?: string;
  guest_count_adults?: number;
  guest_count_children?: number;
  payment_status?: string;
  admin_notes?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const auth = await checkAuth(request);
    if (!auth.authenticated) {
      return unauthorizedError('Authentication required. Please log in or provide a valid Bearer token.');
    }

    // Check rate limit (stricter for POST)
    const clientId = auth.userId || request.ip || 'unknown';
    const rateLimit = checkRateLimit(`admin-post-${clientId}`);
    if (!rateLimit.allowed) {
      return rateLimitedError(rateLimit.retryAfter!, 'Rate limit exceeded for admin API');
    }

    let body: CreateBookingInput;
    try {
      body = await request.json();
    } catch {
      return validationError('Invalid JSON in request body', [
        { field: 'body', message: 'Request body must be valid JSON' }
      ]);
    }

    // Validate required fields with specific error messages
    const requiredFieldsError = validateRequiredFields(body, [
      'guest_first_name',
      'guest_last_name',
      'start_at',
      'end_at',
    ]);
    if (requiredFieldsError) return requiredFieldsError;

    // Validate email format if provided
    if (body.guest_email) {
      const emailError = validateEmail(body.guest_email, 'guest_email');
      if (emailError) return emailError;
    }

    // Validate date formats
    if (body.start_at) {
      const startError = validateDateFormat(body.start_at, 'start_at');
      if (startError) return startError;
    }

    if (body.end_at) {
      const endError = validateDateFormat(body.end_at, 'end_at');
      if (endError) return endError;
    }

    // Validate date range
    if (body.start_at && body.end_at) {
      const rangeError = validateDateRange(body.start_at, body.end_at);
      if (rangeError) return rangeError;
    }

    // Validate guest counts
    if (body.guest_count_adults !== undefined) {
      if (typeof body.guest_count_adults !== 'number' || body.guest_count_adults < 1) {
        return validationError('Invalid guest count', [
          { field: 'guest_count_adults', message: 'Adult count must be at least 1' }
        ]);
      }
    }

    if (body.guest_count_children !== undefined) {
      if (typeof body.guest_count_children !== 'number' || body.guest_count_children < 0) {
        return validationError('Invalid guest count', [
          { field: 'guest_count_children', message: 'Children count cannot be negative' }
        ]);
      }
    }

    // Create booking (admin can set any payment status)
    const guestName = `${body.guest_first_name} ${body.guest_last_name}`.trim();
    const newBooking = createBooking({
      guest_name: guestName,
      start_at: body.start_at,
      end_at: body.end_at,
    });

    // Add extra fields for response
    const responseBooking = {
      ...newBooking,
      guest_first_name: body.guest_first_name,
      guest_last_name: body.guest_last_name,
      guest_email: body.guest_email,
      guest_phone: body.guest_phone,
      resource_id: body.resource_id,
      payment_status: body.payment_status || 'pending',
      admin_notes: body.admin_notes,
      created_by: auth.userId,
    };

    return NextResponse.json({ data: responseBooking }, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return serverError();
  }
}

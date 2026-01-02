/**
 * Bookings API Route
 * GET /api/bookings - List all bookings for the current organization
 * GET /api/bookings?id=<id> - Get a specific booking by ID (with org validation)
 * POST /api/bookings - Create a new booking
 *
 * Rate Limited: 10 requests per minute for public access
 *
 * Multi-Tenancy: All operations are scoped to the current organization.
 * Attempting to access another org's data returns 404 (RLS simulation).
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getAllAuditLogs,
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATE_MACHINE_DIAGRAM,
} from '@/lib/engines/booking';
import {
  validationError,
  serverError,
  validateDateFormat,
  validateDateRange,
  validateEmail,
} from '@/lib/api/errors';
import { checkRateLimit, addRateLimitHeaders, createRateLimitedResponse } from '@/lib/api/rate-limit';
import { getOrganizationFromRequest, notFoundDueToIsolation } from '@/lib/api/auth';
import {
  getBookingsByOrganization,
  getBookingById,
  mockBookings,
  ORG_PINE_VALLEY,
  type MockBooking,
} from '@/lib/data/mock-data';

// Helper to get client ID
function getClientId(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'unknown-client';
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown-client';
}

export async function GET(request: NextRequest) {
  // Check rate limit first
  const clientId = getClientId(request);
  const rateLimitResult = checkRateLimit(clientId, 'PUBLIC_BOOKINGS');

  if (!rateLimitResult.allowed) {
    return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'PUBLIC_BOOKINGS');
  }

  try {
    // Get organization context - default to demo-campground for backwards compatibility
    const organizationId = getOrganizationFromRequest(request) || ORG_PINE_VALLEY;

    const searchParams = request.nextUrl.searchParams;
    const bookingId = searchParams.get('id');

    // If ID is provided, return specific booking with org validation
    if (bookingId) {
      const booking = getBookingById(bookingId, organizationId);
      if (!booking) {
        // RLS simulation: if booking exists but belongs to different org,
        // we still return 404 (not 403) to avoid leaking information
        return notFoundDueToIsolation('Booking', bookingId);
      }
      return NextResponse.json({ data: booking });
    }

    // Return all bookings for this organization
    const bookings = getBookingsByOrganization(organizationId);
    const auditLogs = getAllAuditLogs();

    const response = NextResponse.json({
      data: {
        bookings,
        audit_logs: auditLogs,
        state_machine: {
          transitions: VALID_TRANSITIONS,
          descriptions: STATUS_DESCRIPTIONS,
          diagram: STATE_MACHINE_DIAGRAM,
        },
        // Include organization context in response
        organization: {
          id: organizationId,
        },
      },
    });
    return addRateLimitHeaders(response, rateLimitResult, 'PUBLIC_BOOKINGS');
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return serverError();
  }
}

interface CreateBookingInput {
  guest_name?: string;
  guest_email?: string;
  start_at?: string;
  end_at?: string;
  resource_id?: string;
}

export async function POST(request: NextRequest) {
  // Check rate limit first
  const clientId = getClientId(request);
  const rateLimitResult = checkRateLimit(clientId, 'PUBLIC_BOOKINGS');

  if (!rateLimitResult.allowed) {
    return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'PUBLIC_BOOKINGS');
  }

  try {
    // Get organization context - required for creating bookings
    const organizationId = getOrganizationFromRequest(request) || ORG_PINE_VALLEY;

    const body = await request.json() as CreateBookingInput;

    const { guest_name, guest_email, start_at, end_at, resource_id } = body;

    // Validate required fields with specific messages
    const missingFields: { field: string; message: string }[] = [];

    if (!guest_name || guest_name.trim() === '') {
      missingFields.push({ field: 'guest_name', message: 'Guest name is required' });
    }

    if (missingFields.length > 0) {
      return validationError('Missing required fields', missingFields);
    }

    // Validate email format if provided
    if (guest_email) {
      const emailError = validateEmail(guest_email, 'guest_email');
      if (emailError) return emailError;
    }

    // Validate date formats if provided
    if (start_at) {
      const startError = validateDateFormat(start_at, 'start_at');
      if (startError) return startError;
    }

    if (end_at) {
      const endError = validateDateFormat(end_at, 'end_at');
      if (endError) return endError;
    }

    // Validate date range if both dates provided
    if (start_at && end_at) {
      const rangeError = validateDateRange(start_at, end_at);
      if (rangeError) return rangeError;
    }

    // Create booking for this organization
    const newBooking: MockBooking = {
      id: `booking-${Date.now()}`,
      organizationId,
      resourceId: resource_id || '1',
      guestName: guest_name!,
      guestEmail: guest_email || '',
      startDate: start_at ? new Date(start_at) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: end_at ? new Date(end_at) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'pending',
      confirmationNumber: `BK-${Date.now()}`,
      totalAmount: 0,
    };

    // Add to mock data
    mockBookings.push(newBooking);

    const response = NextResponse.json({ data: newBooking }, { status: 201 });
    return addRateLimitHeaders(response, rateLimitResult, 'PUBLIC_BOOKINGS');
  } catch (error) {
    console.error('Error creating booking:', error);
    return serverError();
  }
}

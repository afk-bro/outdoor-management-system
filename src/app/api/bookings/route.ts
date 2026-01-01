/**
 * Bookings API Route
 * GET /api/bookings - List all bookings
 * GET /api/bookings?id=<id> - Get a specific booking by ID
 * POST /api/bookings - Create a new booking
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getAllBookings,
  createBooking,
  getBooking,
  getAllAuditLogs,
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATE_MACHINE_DIAGRAM,
} from '@/lib/engines/booking';
import {
  validationError,
  notFoundError,
  serverError,
  validateDateFormat,
  validateDateRange,
  validateEmail,
} from '@/lib/api/errors';

export async function GET(request: NextRequest) {
  try {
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
    const auditLogs = getAllAuditLogs();

    return NextResponse.json({
      data: {
        bookings,
        audit_logs: auditLogs,
        state_machine: {
          transitions: VALID_TRANSITIONS,
          descriptions: STATUS_DESCRIPTIONS,
          diagram: STATE_MACHINE_DIAGRAM,
        },
      },
    });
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
  try {
    const body = await request.json() as CreateBookingInput;

    const { guest_name, guest_email, start_at, end_at } = body;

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

    // Create booking
    const newBooking = createBooking({
      guest_name: guest_name!,
      start_at,
      end_at,
    });

    return NextResponse.json({ data: newBooking }, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return serverError();
  }
}

/**
 * Bookings API Route
 * GET /api/bookings - List all bookings
 * POST /api/bookings - Create a new booking
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getAllBookings,
  createBooking,
  getAllAuditLogs,
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATE_MACHINE_DIAGRAM,
} from '@/lib/engines/booking';
import type { BookingStatus, PaymentStatus } from '@/types/database';

export async function GET() {
  try {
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
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { guest_name, start_at, end_at, payment_status } = body as {
      guest_name?: string;
      start_at?: string;
      end_at?: string;
      payment_status?: PaymentStatus;
    };

    // Validate required fields
    if (!guest_name) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required field: guest_name' } },
        { status: 400 }
      );
    }

    // Create booking
    const newBooking = createBooking({
      guest_name,
      start_at,
      end_at,
    });

    return NextResponse.json({
      data: newBooking,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

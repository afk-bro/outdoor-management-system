/**
 * Availability API Route
 * POST /api/availability - Check availability for a date range
 * GET /api/availability/calendar - Get availability calendar for a month
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkAvailability, getAvailabilityCalendar, mockData } from '@/lib/engines/availability';
import type { AvailabilitySearchInput, AvailabilityCalendarInput } from '@/types/engines';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const { organization_id, start_at, end_at } = body as AvailabilitySearchInput;

    if (!organization_id || !start_at || !end_at) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required fields: organization_id, start_at, end_at' } },
        { status: 400 }
      );
    }

    // Validate date formats
    if (isNaN(Date.parse(start_at)) || isNaN(Date.parse(end_at))) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid date format. Use ISO 8601 format.' } },
        { status: 400 }
      );
    }

    // Check that end is after start
    if (new Date(end_at) <= new Date(start_at)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'end_at must be after start_at' } },
        { status: 400 }
      );
    }

    // Check availability
    const result = checkAvailability(body as AvailabilitySearchInput);

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error('Availability check error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const organization_id = searchParams.get('organization_id');
    const month = searchParams.get('month');
    const year = searchParams.get('year');
    const resource_type_id = searchParams.get('resource_type_id') || undefined;

    // Validate required fields
    if (!organization_id || !month || !year) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required params: organization_id, month, year' } },
        { status: 400 }
      );
    }

    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid month. Must be 1-12.' } },
        { status: 400 }
      );
    }

    if (isNaN(yearNum) || yearNum < 2000 || yearNum > 2100) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid year.' } },
        { status: 400 }
      );
    }

    const input: AvailabilityCalendarInput = {
      organization_id,
      month: monthNum,
      year: yearNum,
      resource_type_id,
    };

    const result = getAvailabilityCalendar(input);

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error('Availability calendar error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

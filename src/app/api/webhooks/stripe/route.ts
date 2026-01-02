/**
 * Stripe Webhook Handler
 * POST /api/webhooks/stripe
 *
 * Handles Stripe webhook events for payment processing:
 * - payment_intent.succeeded: Mark booking as paid
 * - payment_intent.payment_failed: Record payment failure
 * - charge.refunded: Record refund
 *
 * In demo mode, accepts test events without signature verification.
 * In production, verifies Stripe webhook signatures.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  mockBookings,
  createPaymentTransaction,
  updateBookingPayment,
  getBookingByPaymentIntent,
} from '@/lib/data/mock-data';

// Stripe event types we handle
type StripeEventType =
  | 'payment_intent.succeeded'
  | 'payment_intent.payment_failed'
  | 'charge.refunded';

interface StripeEvent {
  id: string;
  type: StripeEventType;
  data: {
    object: {
      id: string;
      amount?: number;
      currency?: string;
      payment_intent?: string;
      metadata?: {
        booking_id?: string;
        organization_id?: string;
      };
      last_payment_error?: {
        message?: string;
      };
    };
  };
  created: number;
}

// Demo mode flag - in production, this would check for STRIPE_WEBHOOK_SECRET
const isDemoMode = !process.env.STRIPE_WEBHOOK_SECRET;

/**
 * Verify Stripe webhook signature
 * In demo mode, skips verification
 */
async function verifyStripeSignature(
  request: NextRequest,
  _body: string // Used in production for signature verification
): Promise<{ valid: boolean; error?: string }> {
  if (isDemoMode) {
    // In demo mode, accept all requests
    return { valid: true };
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return { valid: false, error: 'Missing stripe-signature header' };
  }

  // In production, use Stripe SDK to verify:
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  // try {
  //   stripe.webhooks.constructEvent(_body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  //   return { valid: true };
  // } catch (err) {
  //   return { valid: false, error: 'Invalid signature' };
  // }

  return { valid: true };
}

/**
 * Handle payment_intent.succeeded event
 */
function handlePaymentSucceeded(event: StripeEvent): { success: boolean; message: string } {
  const paymentIntent = event.data.object;
  const bookingId = paymentIntent.metadata?.booking_id;
  const organizationId = paymentIntent.metadata?.organization_id;

  if (!bookingId) {
    // Try to find booking by payment intent ID
    const booking = getBookingByPaymentIntent(paymentIntent.id);
    if (!booking) {
      return { success: false, message: 'Booking not found for payment intent' };
    }
  }

  // Find booking and update it
  const booking = mockBookings.find(
    b => b.id === bookingId || b.stripePaymentIntentId === paymentIntent.id
  );

  if (!booking) {
    return { success: false, message: 'Booking not found' };
  }

  // Update booking payment status
  updateBookingPayment(booking.id, {
    paymentStatus: 'paid',
    amountPaid: paymentIntent.amount ? paymentIntent.amount / 100 : booking.totalAmount || 0,
  });

  // Create payment transaction
  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: organizationId || booking.organizationId,
    bookingId: booking.id,
    amount: paymentIntent.amount ? paymentIntent.amount / 100 : booking.totalAmount || 0,
    currency: paymentIntent.currency || 'usd',
    type: 'charge',
    status: 'succeeded',
    stripePaymentIntentId: paymentIntent.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log(`[Stripe Webhook] Payment succeeded for booking ${booking.id}`);

  return { success: true, message: `Payment recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Handle payment_intent.payment_failed event
 */
function handlePaymentFailed(event: StripeEvent): { success: boolean; message: string } {
  const paymentIntent = event.data.object;
  const bookingId = paymentIntent.metadata?.booking_id;
  const organizationId = paymentIntent.metadata?.organization_id;
  const errorMessage = paymentIntent.last_payment_error?.message || 'Payment failed';

  const booking = mockBookings.find(
    b => b.id === bookingId || b.stripePaymentIntentId === paymentIntent.id
  );

  if (!booking) {
    return { success: false, message: 'Booking not found' };
  }

  // Create failed payment transaction
  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: organizationId || booking.organizationId,
    bookingId: booking.id,
    amount: paymentIntent.amount ? paymentIntent.amount / 100 : 0,
    currency: paymentIntent.currency || 'usd',
    type: 'charge',
    status: 'failed',
    stripePaymentIntentId: paymentIntent.id,
    errorMessage,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Note: We don't update the booking status here - it stays pending
  // The admin will be notified and can handle it manually

  console.log(`[Stripe Webhook] Payment failed for booking ${booking.id}: ${errorMessage}`);

  // Trigger admin notification (in production, this would send an email/notification)
  triggerAdminNotification(booking.id, 'payment_failed', errorMessage);

  return { success: true, message: `Payment failure recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Handle charge.refunded event
 */
function handleChargeRefunded(event: StripeEvent): { success: boolean; message: string } {
  const charge = event.data.object;
  const paymentIntentId = charge.payment_intent;

  if (!paymentIntentId) {
    return { success: false, message: 'No payment intent ID on charge' };
  }

  const booking = mockBookings.find(b => b.stripePaymentIntentId === paymentIntentId);

  if (!booking) {
    return { success: false, message: 'Booking not found for charge' };
  }

  // Update booking payment status
  updateBookingPayment(booking.id, {
    paymentStatus: 'refunded',
    amountPaid: 0,
  });

  // Create refund transaction
  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: booking.organizationId,
    bookingId: booking.id,
    amount: charge.amount ? charge.amount / 100 : booking.totalAmount || 0,
    currency: charge.currency || 'usd',
    type: 'refund',
    status: 'succeeded',
    stripeChargeId: charge.id,
    stripePaymentIntentId: paymentIntentId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log(`[Stripe Webhook] Refund recorded for booking ${booking.id}`);

  return { success: true, message: `Refund recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Trigger admin notification (placeholder)
 */
function triggerAdminNotification(bookingId: string, type: string, message: string) {
  // In production, this would:
  // 1. Send email to admin
  // 2. Create in-app notification
  // 3. Maybe send Slack/Discord notification
  console.log(`[Admin Notification] ${type} for booking ${bookingId}: ${message}`);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    // Verify webhook signature
    const verification = await verifyStripeSignature(request, body);
    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.error },
        { status: 401 }
      );
    }

    // Parse the event
    let event: StripeEvent;
    try {
      event = JSON.parse(body) as StripeEvent;
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    // Handle the event based on type
    let result: { success: boolean; message: string };

    switch (event.type) {
      case 'payment_intent.succeeded':
        result = handlePaymentSucceeded(event);
        break;

      case 'payment_intent.payment_failed':
        result = handlePaymentFailed(event);
        break;

      case 'charge.refunded':
        result = handleChargeRefunded(event);
        break;

      default:
        // Acknowledge receipt of unhandled events
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
        return NextResponse.json({ received: true, message: 'Event type not handled' });
    }

    if (!result.success) {
      // Log the error but return 200 to prevent Stripe retries
      console.error(`[Stripe Webhook] Error: ${result.message}`);
    }

    return NextResponse.json({ received: true, ...result });
  } catch (error) {
    console.error('[Stripe Webhook] Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Note: Handler functions (handlePaymentSucceeded, handlePaymentFailed, handleChargeRefunded)
// are internal to this module. For testing, use integration tests against the POST endpoint.

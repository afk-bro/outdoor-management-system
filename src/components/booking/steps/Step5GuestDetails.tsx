'use client';

import { User, Mail, Phone, MapPin, MessageSquare, AlertCircle } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';

interface Step5GuestDetailsProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step5GuestDetails({
  config,
  bookingState,
  updateBookingState,
  errors,
}: Step5GuestDetailsProps) {
  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Your Information
      </h2>
      <p className="mt-2 text-gray-600">
        Please provide your contact details for this reservation.
      </p>

      {/* Name Fields */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
            First Name <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={bookingState.guestFirstName}
              onChange={(e) => updateBookingState({ guestFirstName: e.target.value })}
              placeholder="John"
              autoComplete="given-name"
              className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                errors.guestFirstName
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.guestFirstName ? 'true' : 'false'}
              aria-describedby={errors.guestFirstName ? 'firstName-error' : undefined}
              aria-required="true"
            />
            {errors.guestFirstName && (
              <div id="firstName-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.guestFirstName}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
            Last Name <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={bookingState.guestLastName}
              onChange={(e) => updateBookingState({ guestLastName: e.target.value })}
              placeholder="Smith"
              autoComplete="family-name"
              className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                errors.guestLastName
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.guestLastName ? 'true' : 'false'}
              aria-describedby={errors.guestLastName ? 'lastName-error' : undefined}
              aria-required="true"
            />
            {errors.guestLastName && (
              <div id="lastName-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.guestLastName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Email Field */}
      <div className="mt-6">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email Address <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-1">
          <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="email"
            id="email"
            name="email"
            value={bookingState.guestEmail}
            onChange={(e) => updateBookingState({ guestEmail: e.target.value })}
            placeholder="john.smith@example.com"
            autoComplete="email"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestEmail
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestEmail ? 'true' : 'false'}
            aria-describedby={errors.guestEmail ? 'email-error email-hint' : 'email-hint'}
            aria-required="true"
          />
          {errors.guestEmail && (
            <div id="email-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestEmail}
            </div>
          )}
        </div>
        <p id="email-hint" className="mt-1 text-sm text-gray-500">
          We'll send your booking confirmation to this email.
        </p>
      </div>

      {/* Phone Field */}
      <div className="mt-6">
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-1">
          <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="tel"
            id="phone"
            name="phone"
            value={bookingState.guestPhone}
            onChange={(e) => updateBookingState({ guestPhone: e.target.value })}
            placeholder="(555) 123-4567"
            autoComplete="tel"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestPhone
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestPhone ? 'true' : 'false'}
            aria-describedby={errors.guestPhone ? 'phone-error phone-hint' : 'phone-hint'}
            aria-required="true"
          />
          {errors.guestPhone && (
            <div id="phone-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestPhone}
            </div>
          )}
        </div>
        <p id="phone-hint" className="mt-1 text-sm text-gray-500">
          We may contact you regarding your booking.
        </p>
      </div>

      {/* Address Field */}
      <div className="mt-6">
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Address
        </label>
        <div className="relative mt-1">
          <MapPin className="absolute left-4 top-3 h-5 w-5 text-gray-400" aria-hidden="true" />
          <textarea
            id="address"
            name="address"
            rows={2}
            value={bookingState.guestAddress}
            onChange={(e) => updateBookingState({ guestAddress: e.target.value })}
            placeholder="123 Main St, City, State 12345"
            autoComplete="street-address"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestAddress
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestAddress ? 'true' : 'false'}
            aria-describedby={errors.guestAddress ? 'address-error' : undefined}
          />
          {errors.guestAddress && (
            <div id="address-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestAddress}
            </div>
          )}
        </div>
      </div>

      {/* Notes Field */}
      <div className="mt-6">
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Special Requests or Notes
        </label>
        <div className="relative mt-1">
          <MessageSquare className="absolute left-4 top-3 h-5 w-5 text-gray-400" aria-hidden="true" />
          <textarea
            id="notes"
            name="notes"
            rows={3}
            value={bookingState.guestNotes}
            onChange={(e) => updateBookingState({ guestNotes: e.target.value })}
            placeholder="Any special requests or information we should know about..."
            aria-describedby="notes-hint"
            className="block w-full rounded-lg border border-gray-300 py-3 pl-12 pr-4 shadow-sm transition-colors focus:border-[var(--org-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--org-primary)]/20"
          />
        </div>
        <p id="notes-hint" className="mt-1 text-sm text-gray-500">
          Optional: Let us know if you have any special requests.
        </p>
      </div>

      {/* Booking Summary */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="font-medium text-gray-900">Booking Summary</h3>
        <div className="mt-3 space-y-2 text-sm text-gray-600">
          <p>
            <span className="font-medium">Check-in:</span>{' '}
            {bookingState.checkInDate ? formatDate(bookingState.checkInDate) : 'Not selected'}
          </p>
          <p>
            <span className="font-medium">Check-out:</span>{' '}
            {bookingState.checkOutDate ? formatDate(bookingState.checkOutDate) : 'Not selected'}
          </p>
          <p>
            <span className="font-medium">{config.labels.guestPlural}:</span>{' '}
            {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
            {bookingState.children > 0 && `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
          </p>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <span className="font-medium">Privacy:</span> Your information is secure and will only be used to
          process your reservation and send booking-related communications.
        </p>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

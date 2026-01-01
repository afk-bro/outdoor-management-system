'use client';

import { Users, AlertCircle } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';

interface Step1DatesProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step1Dates({
  config,
  bookingState,
  updateBookingState,
  errors,
}: Step1DatesProps) {
  // Calculate minimum date (today if same-day allowed, tomorrow otherwise)
  const today = new Date();
  const minDate = config.sameDayAllowed
    ? today.toISOString().split('T')[0]
    : new Date(today.setDate(today.getDate() + 1)).toISOString().split('T')[0];

  // Calculate maximum date based on maxAdvanceDays
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + config.maxAdvanceDays);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  // Calculate minimum checkout date (day after check-in)
  const minCheckoutDate = bookingState.checkInDate
    ? new Date(new Date(bookingState.checkInDate).setDate(new Date(bookingState.checkInDate).getDate() + 1))
        .toISOString()
        .split('T')[0]
    : minDate;

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
        When would you like to stay?
      </h2>
      <p className="mt-2 text-gray-600 dark:text-gray-300">
        Select your {config.labels.checkInLabel.toLowerCase()} and {config.labels.checkOutLabel.toLowerCase()} dates.
      </p>

      {/* Date Inputs */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="checkin" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {config.labels.checkInLabel} Date
          </label>
          <div className="relative mt-1">
            <input
              type="date"
              id="checkin"
              name="checkin"
              value={bookingState.checkInDate}
              min={minDate}
              max={maxDateStr}
              onChange={(e) => {
                updateBookingState({ checkInDate: e.target.value });
                // Reset checkout if it's before the new checkin
                if (bookingState.checkOutDate && e.target.value >= bookingState.checkOutDate) {
                  updateBookingState({ checkOutDate: '' });
                }
              }}
              className={`block w-full rounded-lg border px-4 py-3 shadow-sm transition-colors focus:outline-none focus:ring-2 dark:bg-gray-700 dark:text-white ${
                errors.checkInDate
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 dark:border-gray-600 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.checkInDate ? 'true' : 'false'}
              aria-describedby={errors.checkInDate ? 'checkin-error' : undefined}
            />
            {errors.checkInDate && (
              <div id="checkin-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.checkInDate}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="checkout" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {config.labels.checkOutLabel} Date
          </label>
          <div className="relative mt-1">
            <input
              type="date"
              id="checkout"
              name="checkout"
              value={bookingState.checkOutDate}
              min={minCheckoutDate}
              max={maxDateStr}
              onChange={(e) => updateBookingState({ checkOutDate: e.target.value })}
              disabled={!bookingState.checkInDate}
              className={`block w-full rounded-lg border px-4 py-3 shadow-sm transition-colors focus:outline-none focus:ring-2 dark:bg-gray-700 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-600 disabled:text-gray-500 dark:disabled:text-gray-400 ${
                errors.checkOutDate
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 dark:border-gray-600 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.checkOutDate ? 'true' : 'false'}
              aria-describedby={errors.checkOutDate ? 'checkout-error' : undefined}
            />
            {errors.checkOutDate && (
              <div id="checkout-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.checkOutDate}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stay Duration Display */}
      {bookingState.checkInDate && bookingState.checkOutDate && (
        <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-700 p-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">Duration:</span>{' '}
            {calculateNights(bookingState.checkInDate, bookingState.checkOutDate)} night
            {calculateNights(bookingState.checkInDate, bookingState.checkOutDate) !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* Guest Count */}
      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          How many {config.labels.guestPlural.toLowerCase()}?
        </h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="adults" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Adults
            </label>
            <div className="relative mt-1">
              <Users className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" aria-hidden="true" />
              <input
                type="number"
                id="adults"
                name="adults"
                min="1"
                max="20"
                value={bookingState.adults}
                onChange={(e) => updateBookingState({ adults: Math.max(1, parseInt(e.target.value) || 1) })}
                className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 dark:bg-gray-700 dark:text-white ${
                  errors.adults
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-gray-300 dark:border-gray-600 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                }`}
                aria-invalid={errors.adults ? 'true' : 'false'}
                aria-describedby={errors.adults ? 'adults-error' : undefined}
              />
              {errors.adults && (
                <div id="adults-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  {errors.adults}
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="children" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Children
            </label>
            <div className="relative mt-1">
              <Users className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" aria-hidden="true" />
              <input
                type="number"
                id="children"
                name="children"
                min="0"
                max="20"
                value={bookingState.children}
                onChange={(e) => updateBookingState({ children: Math.max(0, parseInt(e.target.value) || 0) })}
                className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 py-3 pl-12 pr-4 shadow-sm transition-colors focus:border-[var(--org-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--org-primary)]/20 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Total Guests Display */}
        <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-700 p-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">Total {config.labels.guestPlural.toLowerCase()}:</span>{' '}
            {bookingState.adults + bookingState.children} (
            {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
            {bookingState.children > 0 && `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
            )
          </p>
        </div>
      </div>
    </div>
  );
}

function calculateNights(checkIn: string, checkOut: string): number {
  const startDate = new Date(checkIn);
  const endDate = new Date(checkOut);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

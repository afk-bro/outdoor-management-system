'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, MessageSquare, AlertCircle, Lock, Eye, EyeOff, UserPlus } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { getGuestSession, getGuestByEmail } from '@/lib/data/guest-accounts-store';

interface Step5GuestDetailsProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug: string;
  onCreateAccountChange?: (create: boolean, password: string) => void;
  createAccount?: boolean;
  accountPassword?: string;
}

export function Step5GuestDetails({
  config,
  bookingState,
  updateBookingState,
  errors,
  slug,
  onCreateAccountChange,
  createAccount = false,
  accountPassword = '',
}: Step5GuestDetailsProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localCreateAccount, setLocalCreateAccount] = useState(createAccount);
  const [localPassword, setLocalPassword] = useState(accountPassword);
  const [isReturningGuest, setIsReturningGuest] = useState(false);

  // Check if user is logged in as guest
  useEffect(() => {
    const session = getGuestSession(slug);
    if (session && !bookingState.guestEmail) {
      // Pre-fill from session
      updateBookingState({
        guestFirstName: session.firstName,
        guestLastName: session.lastName,
        guestEmail: session.email,
        guestPhone: session.phone,
        guestAddress: session.address,
      });
      setIsReturningGuest(true);
    }
  }, [slug, bookingState.guestEmail, updateBookingState]);

  // Check for existing account when email changes
  useEffect(() => {
    if (bookingState.guestEmail && bookingState.guestEmail.includes('@')) {
      const existingAccount = getGuestByEmail(bookingState.guestEmail, slug);
      if (existingAccount) {
        setIsReturningGuest(true);
        // Pre-fill if not already filled
        if (!bookingState.guestFirstName) {
          updateBookingState({
            guestFirstName: existingAccount.firstName,
            guestLastName: existingAccount.lastName,
            guestPhone: existingAccount.phone,
            guestAddress: existingAccount.address,
          });
        }
      } else {
        setIsReturningGuest(false);
      }
    }
  }, [bookingState.guestEmail, slug, bookingState.guestFirstName, updateBookingState]);

  const handleCreateAccountChange = (checked: boolean) => {
    setLocalCreateAccount(checked);
    if (!checked) {
      setLocalPassword('');
      setConfirmPassword('');
    }
    onCreateAccountChange?.(checked, checked ? localPassword : '');
  };

  const handlePasswordChange = (password: string) => {
    setLocalPassword(password);
    onCreateAccountChange?.(localCreateAccount, password);
  };

  // Password strength indicator
  const getPasswordStrength = (password: string): { level: string; color: string; width: string } => {
    if (password.length === 0) return { level: '', color: '', width: '0%' };
    if (password.length < 6) return { level: 'Weak', color: 'bg-red-500', width: '25%' };
    if (password.length < 8) return { level: 'Fair', color: 'bg-yellow-500', width: '50%' };
    if (password.length < 12 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { level: 'Good', color: 'bg-blue-500', width: '75%' };
    }
    if (password.length >= 12 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
      return { level: 'Strong', color: 'bg-green-500', width: '100%' };
    }
    return { level: 'Good', color: 'bg-blue-500', width: '75%' };
  };

  const passwordStrength = getPasswordStrength(localPassword);
  const passwordsMatch = localPassword === confirmPassword;

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Your Information
      </h2>
      <p className="mt-2 text-gray-600">
        Please provide your contact details for this reservation.
      </p>

      {/* Returning Guest Notice */}
      {isReturningGuest && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-800">
              Welcome back! We've pre-filled your details from your account.
            </p>
          </div>
        </div>
      )}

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

      {/* Create Account Section - Only show if not already a returning guest */}
      {!isReturningGuest && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="createAccount"
              checked={localCreateAccount}
              onChange={(e) => handleCreateAccountChange(e.target.checked)}
              className="mt-1 h-5 w-5 rounded border-gray-300 text-[var(--org-primary)] focus:ring-[var(--org-primary)]"
            />
            <div className="flex-1">
              <label htmlFor="createAccount" className="block text-sm font-medium text-gray-900 cursor-pointer">
                Create an account for faster bookings
              </label>
              <p className="mt-1 text-sm text-gray-500">
                Save your details for quick rebooking and view your booking history.
              </p>
            </div>
          </div>

          {/* Password Fields - Show when create account is checked */}
          {localCreateAccount && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6">
              <div>
                <label htmlFor="accountPassword" className="block text-sm font-medium text-gray-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="accountPassword"
                    value={localPassword}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className={`block w-full rounded-lg border py-3 pl-12 pr-12 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.accountPassword
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {/* Password strength indicator */}
                {localPassword && (
                  <div className="mt-2">
                    <div className="h-1 w-full rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full transition-all ${passwordStrength.color}`}
                        style={{ width: passwordStrength.width }}
                      />
                    </div>
                    <p className={`mt-1 text-xs ${
                      passwordStrength.level === 'Strong' ? 'text-green-600' :
                      passwordStrength.level === 'Good' ? 'text-blue-600' :
                      passwordStrength.level === 'Fair' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      Password strength: {passwordStrength.level}
                    </p>
                  </div>
                )}

                {errors.accountPassword && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                    <AlertCircle className="h-4 w-4" />
                    {errors.accountPassword}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      confirmPassword && !passwordsMatch
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                    }`}
                  />
                </div>
                {confirmPassword && !passwordsMatch && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    Passwords do not match
                  </div>
                )}
                {confirmPassword && passwordsMatch && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Passwords match
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-500">
                Password must be at least 6 characters. For better security, use a mix of letters, numbers, and symbols.
              </p>
            </div>
          )}
        </div>
      )}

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

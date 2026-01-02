'use client';

import { useState, useEffect } from 'react';
import { Check, MapPin, Users, AlertCircle, Sparkles, Clock, Bell, CheckCircle2, Mail, Phone, User, Users2, Tag, Link2 } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';
import {
  addWaitlistEntry,
  getWaitlistCount,
  WaitlistEntry,
} from '@/lib/data/waitlist-store';

// Group discount percentage for booking 3+ resources
const GROUP_DISCOUNT_PERCENT = 10;

// Mock resources for each resource type - in production, this would come from the API
// filtered by availability for the selected dates
const mockResources = [
  // Tent Campsites
  {
    id: 'site-a1',
    resourceTypeId: 'campsite-tent',
    name: 'Site A1',
    code: 'A1',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'Lakefront', shade: 'Partial', size: 'Large' },
    imageUrl: null,
    isAvailable: true,
  },
  {
    id: 'site-a2',
    resourceTypeId: 'campsite-tent',
    name: 'Site A2',
    code: 'A2',
    capacity: 4,
    basePrice: 30,
    attributes: { location: 'Forest', shade: 'Full', size: 'Medium' },
    imageUrl: null,
    isAvailable: true,
  },
  {
    id: 'site-a3',
    resourceTypeId: 'campsite-tent',
    name: 'Site A3',
    code: 'A3',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'Meadow', shade: 'None', size: 'Large' },
    imageUrl: null,
    isAvailable: false, // Not available - shows as unavailable
  },
  // RV Sites
  {
    id: 'rv-1',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 1',
    code: 'RV1',
    capacity: 8,
    basePrice: 55,
    attributes: { hookups: 'Full', length: 45, pullThrough: true },
    imageUrl: null,
    isAvailable: true,
  },
  {
    id: 'rv-2',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 2',
    code: 'RV2',
    capacity: 6,
    basePrice: 50,
    attributes: { hookups: 'Full', length: 35, pullThrough: false },
    imageUrl: null,
    isAvailable: true,
  },
  {
    id: 'rv-3',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 3',
    code: 'RV3',
    capacity: 8,
    basePrice: 60,
    attributes: { hookups: 'Full', length: 50, pullThrough: true, premium: true },
    imageUrl: null,
    isAvailable: true,
  },
  // Rustic Cabins
  {
    id: 'cabin-1',
    resourceTypeId: 'cabin',
    name: 'Cabin 1',
    code: 'CB1',
    capacity: 4,
    basePrice: 95,
    attributes: { bedrooms: 1, bathrooms: 1, view: 'Mountain' },
    imageUrl: null,
    isAvailable: true,
  },
  {
    id: 'cabin-2',
    resourceTypeId: 'cabin',
    name: 'Cabin 2',
    code: 'CB2',
    capacity: 6,
    basePrice: 125,
    attributes: { bedrooms: 2, bathrooms: 1, view: 'Lake' },
    imageUrl: null,
    isAvailable: true,
  },
];

// Fully booked resource type - for testing waitlist
const FULLY_BOOKED_TYPE_ID = 'fully-booked-test';

interface Step3ResourceSelectProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug?: string;
}

export function Step3ResourceSelect({
  config,
  bookingState,
  updateBookingState,
  errors,
  slug = 'demo-campground',
}: Step3ResourceSelectProps) {
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [waitlistEntry, setWaitlistEntry] = useState<WaitlistEntry | null>(null);
  const [waitlistFormData, setWaitlistFormData] = useState({
    firstName: bookingState.guestFirstName || '',
    lastName: bookingState.guestLastName || '',
    email: bookingState.guestEmail || '',
    phone: bookingState.guestPhone || '',
    notes: '',
  });
  const [waitlistErrors, setWaitlistErrors] = useState<Record<string, string>>({});
  const [currentWaitlistCount, setCurrentWaitlistCount] = useState(0);

  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Filter resources by selected type
  const allResources = mockResources.filter(
    (r) => r.resourceTypeId === bookingState.resourceTypeId
  );

  // Check if this is a "fully booked" test scenario
  const isFullyBookedTest = bookingState.resourceTypeId === FULLY_BOOKED_TYPE_ID;

  // Get available resources (for normal flow)
  const availableResources = allResources.filter((r) => r.isAvailable);

  // Determine if all resources are unavailable (fully booked)
  const isFullyBooked = isFullyBookedTest || (allResources.length > 0 && availableResources.length === 0);

  // Load current waitlist count
  useEffect(() => {
    if (isFullyBooked && bookingState.checkInDate && bookingState.checkOutDate && bookingState.resourceTypeId) {
      const count = getWaitlistCount(
        slug,
        bookingState.checkInDate,
        bookingState.checkOutDate,
        bookingState.resourceTypeId
      );
      setCurrentWaitlistCount(count);
    }
  }, [isFullyBooked, slug, bookingState.checkInDate, bookingState.checkOutDate, bookingState.resourceTypeId]);

  // Calculate number of nights
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  // Calculate price for a resource
  const calculatePrice = (basePrice: number) => {
    const subtotal = basePrice * nights;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    return { subtotal, tax, total, perNight: basePrice };
  };

  // Handle resource selection (single mode)
  const handleSelectResource = (resourceId: string | null, anyAvailable: boolean) => {
    updateBookingState({
      resourceId,
      anyAvailable,
    });
  };

  // Handle resource toggle for group booking mode
  const handleToggleResource = (resourceId: string) => {
    const currentIds = bookingState.selectedResourceIds || [];
    const isSelected = currentIds.includes(resourceId);

    if (isSelected) {
      // Remove from selection
      updateBookingState({
        selectedResourceIds: currentIds.filter(id => id !== resourceId),
      });
    } else {
      // Add to selection
      updateBookingState({
        selectedResourceIds: [...currentIds, resourceId],
      });
    }
  };

  // Calculate combined pricing for group booking
  const calculateGroupPricing = () => {
    const selectedIds = bookingState.selectedResourceIds || [];
    const selectedResources = availableResources.filter(r => selectedIds.includes(r.id));

    let subtotal = 0;
    selectedResources.forEach(resource => {
      subtotal += resource.basePrice * nights;
    });

    const tax = subtotal * 0.08;
    const hasGroupDiscount = selectedResources.length >= 3;
    const discountAmount = hasGroupDiscount ? subtotal * (GROUP_DISCOUNT_PERCENT / 100) : 0;
    const total = subtotal - discountAmount + tax;

    return {
      subtotal,
      tax,
      discountAmount,
      hasGroupDiscount,
      total,
      resourceCount: selectedResources.length,
      totalCapacity: selectedResources.reduce((sum, r) => sum + r.capacity, 0),
    };
  };

  // Get attribute display string
  const getAttributeDisplay = (resource: typeof mockResources[0]) => {
    const attrs = resource.attributes as Record<string, unknown>;
    const displays: string[] = [];

    if (attrs.location) displays.push(attrs.location as string);
    if (attrs.shade) displays.push(`${attrs.shade} shade`);
    if (attrs.hookups) displays.push(`${attrs.hookups} hookups`);
    if (attrs.pullThrough) displays.push('Pull-through');
    if (attrs.view) displays.push(`${attrs.view} view`);
    if (attrs.bedrooms) displays.push(`${attrs.bedrooms} BR`);
    if (attrs.bathrooms) displays.push(`${attrs.bathrooms} BA`);

    return displays.slice(0, 3).join(' • ');
  };

  // Validate waitlist form
  const validateWaitlistForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!waitlistFormData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!waitlistFormData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!waitlistFormData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(waitlistFormData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!waitlistFormData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setWaitlistErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle waitlist submission
  const handleJoinWaitlist = () => {
    if (!validateWaitlistForm()) return;

    const entry = addWaitlistEntry({
      organizationSlug: slug,
      checkInDate: bookingState.checkInDate,
      checkOutDate: bookingState.checkOutDate,
      resourceTypeId: bookingState.resourceTypeId || '',
      resourceTypeName: selectedType?.name || 'Unknown',
      adults: bookingState.adults,
      children: bookingState.children,
      guestFirstName: waitlistFormData.firstName,
      guestLastName: waitlistFormData.lastName,
      guestEmail: waitlistFormData.email,
      guestPhone: waitlistFormData.phone,
      notes: waitlistFormData.notes,
      status: 'waiting',
    });

    setWaitlistEntry(entry);
    setWaitlistSubmitted(true);
  };

  // Render waitlist success message
  if (waitlistSubmitted && waitlistEntry) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6">
          <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          You&apos;re on the Waitlist!
        </h2>
        <p className="mt-3 text-gray-600 dark:text-gray-300 max-w-md mx-auto">
          We&apos;ve added you to the waitlist for {selectedType?.name}. You&apos;re currently
          <span className="font-semibold text-gray-900 dark:text-white"> #{waitlistEntry.position}</span> in line.
        </p>

        {/* Waitlist Details Card */}
        <div className="mt-8 max-w-md mx-auto bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-left">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Waitlist Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Resource Type:</span>
              <span className="font-medium text-gray-900 dark:text-white">{selectedType?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Dates:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Guests:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
                {bookingState.children > 0 && `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Position:</span>
              <span className="font-medium text-green-600 dark:text-green-400">#{waitlistEntry.position}</span>
            </div>
          </div>
        </div>

        {/* What happens next */}
        <div className="mt-8 max-w-md mx-auto text-left">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">What happens next?</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <span>We&apos;ll notify you immediately by email if a spot opens up.</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <span>You&apos;ll have 24 hours to complete your booking once notified.</span>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span>A confirmation email has been sent to {waitlistFormData.email}</span>
            </li>
          </ul>
        </div>

        {/* Back to site button */}
        <div className="mt-8">
          <a
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            Return to {config.name}
          </a>
        </div>
      </div>
    );
  }

  // Render fully booked state with waitlist option
  if (isFullyBooked) {
    return (
      <div>
        <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          Select your {config.labels.resourceSingular.toLowerCase()}
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Choose a specific {config.labels.resourceSingular.toLowerCase()} or let us assign the best available one.
        </p>

        {/* Booking Summary */}
        <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">{selectedType?.name}</span>
            <span>&bull;</span>
            <span>{nights} night{nights !== 1 ? 's' : ''}</span>
            <span>&bull;</span>
            <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
            <span>&bull;</span>
            <span>
              {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* No Availability Message */}
        <div className="mt-8 rounded-xl border-2 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 p-8">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">No Availability</h3>
              <p className="mt-1 text-gray-600 dark:text-gray-300">
                Unfortunately, all {selectedType?.name || config.labels.resourcePlural.toLowerCase()} are fully booked for your selected dates.
              </p>
              {currentWaitlistCount > 0 && (
                <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                  {currentWaitlistCount} {currentWaitlistCount === 1 ? 'person is' : 'people are'} already on the waitlist for these dates.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Join Waitlist Section */}
        {!showWaitlistForm ? (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowWaitlistForm(true)}
              className="w-full flex items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-6 text-gray-700 dark:text-gray-200 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/70 transition-colors">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-gray-900 dark:text-white block">Join Waitlist</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">Get notified if a spot opens up</span>
              </div>
            </button>
          </div>
        ) : (
          /* Waitlist Form */
          <div className="mt-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Join the Waitlist</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">We&apos;ll notify you if availability opens up</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* First Name */}
              <div>
                <label htmlFor="waitlist-firstname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  First Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="waitlist-firstname"
                    value={waitlistFormData.firstName}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, firstName: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.firstName ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="John"
                  />
                </div>
                {waitlistErrors.firstName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.firstName}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="waitlist-lastname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Last Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="waitlist-lastname"
                    value={waitlistFormData.lastName}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, lastName: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.lastName ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="Doe"
                  />
                </div>
                {waitlistErrors.lastName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.lastName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="waitlist-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    id="waitlist-email"
                    value={waitlistFormData.email}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, email: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.email ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="john@example.com"
                  />
                </div>
                {waitlistErrors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="waitlist-phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="tel"
                    id="waitlist-phone"
                    value={waitlistFormData.phone}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, phone: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.phone ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="(555) 123-4567"
                  />
                </div>
                {waitlistErrors.phone && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.phone}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="mt-4">
              <label htmlFor="waitlist-notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes (optional)
              </label>
              <textarea
                id="waitlist-notes"
                value={waitlistFormData.notes}
                onChange={(e) => setWaitlistFormData({ ...waitlistFormData, notes: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 resize-none"
                placeholder="Any special requests or flexibility with dates..."
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowWaitlistForm(false)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleJoinWaitlist}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: config.primaryColor }}
              >
                Join Waitlist
              </button>
            </div>
          </div>
        )}

        {/* Alternative Options */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Or try{' '}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="font-medium hover:underline"
              style={{ color: config.primaryColor }}
            >
              different dates
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="font-medium hover:underline"
              style={{ color: config.primaryColor }}
            >
              another {config.labels.resourceSingular.toLowerCase()} type
            </button>
          </p>
        </div>
      </div>
    );
  }

  // GROUP BOOKING MODE
  if (bookingState.isGroupBooking) {
    const groupPricing = calculateGroupPricing();

    return (
      <div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
            <Users2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              Select Multiple {config.labels.resourcePlural}
            </h2>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              Group Booking Mode
            </p>
          </div>
        </div>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          Select the {config.labels.resourcePlural.toLowerCase()} you need for your group. Book 3 or more for a {GROUP_DISCOUNT_PERCENT}% discount!
        </p>

        {/* Booking Summary */}
        <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">{selectedType?.name}</span>
            <span>&bull;</span>
            <span>{nights} night{nights !== 1 ? 's' : ''}</span>
            <span>&bull;</span>
            <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
            <span>&bull;</span>
            <span>
              {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {errors.resourceId && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-700 p-4 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            {errors.resourceId}
          </div>
        )}

        {/* Selection Summary */}
        {groupPricing.resourceCount > 0 && (
          <div className="mt-6 rounded-xl border-2 border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {groupPricing.resourceCount} {groupPricing.resourceCount === 1 ? config.labels.resourceSingular : config.labels.resourcePlural} Selected
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Combined capacity: {groupPricing.totalCapacity} {config.labels.guestPlural.toLowerCase()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  ${groupPricing.total.toFixed(2)}
                </p>
                {groupPricing.hasGroupDiscount && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1 justify-end">
                    <Tag className="h-3 w-3" />
                    {GROUP_DISCOUNT_PERCENT}% group discount
                  </p>
                )}
              </div>
            </div>

            {/* Detailed breakdown */}
            <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Subtotal ({groupPricing.resourceCount} × {nights} nights)</span>
                <span>${groupPricing.subtotal.toFixed(2)}</span>
              </div>
              {groupPricing.hasGroupDiscount && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Group discount (-{GROUP_DISCOUNT_PERCENT}%)</span>
                  <span>-${groupPricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Taxes & fees (8%)</span>
                <span>${groupPricing.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 dark:text-white pt-2 border-t border-green-200 dark:border-green-700">
                <span>Total</span>
                <span>${groupPricing.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Group Discount Prompt */}
        {groupPricing.resourceCount > 0 && groupPricing.resourceCount < 3 && (
          <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 p-3">
            <p className="text-sm text-amber-700 dark:text-amber-300">
              <strong>Tip:</strong> Select {3 - groupPricing.resourceCount} more {config.labels.resourceSingular.toLowerCase()}(s) to unlock {GROUP_DISCOUNT_PERCENT}% group discount!
            </p>
          </div>
        )}

        {/* Resource Grid - Multi-select */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
            Available {config.labels.resourcePlural}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {availableResources.map((resource) => {
              const isSelected = (bookingState.selectedResourceIds || []).includes(resource.id);
              const pricing = calculatePrice(resource.basePrice);

              return (
                <button
                  key={resource.id}
                  type="button"
                  onClick={() => handleToggleResource(resource.id)}
                  className={`relative flex flex-col rounded-xl border-2 p-5 text-left transition-all hover:shadow-md ${
                    isSelected
                      ? 'border-green-500 dark:border-green-400 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  aria-pressed={isSelected}
                >
                  {/* Selected Indicator */}
                  {isSelected && (
                    <div className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white">
                      <Check className="h-4 w-4" />
                    </div>
                  )}

                  {/* Selection number badge */}
                  {isSelected && (
                    <div className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-white text-xs font-bold">
                      {(bookingState.selectedResourceIds || []).indexOf(resource.id) + 1}
                    </div>
                  )}

                  {/* Resource Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{resource.name}</h4>
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {getAttributeDisplay(resource)}
                      </p>
                    </div>
                  </div>

                  {/* Capacity */}
                  <div className="mt-3 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                    <Users className="h-4 w-4" />
                    <span>Up to {resource.capacity} {config.labels.guestPlural.toLowerCase()}</span>
                  </div>

                  {/* Pricing */}
                  <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          ${pricing.perNight}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          ${pricing.total.toFixed(2)}
                        </span>
                        <span className="block text-xs text-gray-500 dark:text-gray-400">total</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* No Resources Available */}
        {availableResources.length === 0 && (
          <div className="mt-8 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
            <MapPin className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No {config.labels.resourcePlural.toLowerCase()} available</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Sorry, there are no {config.labels.resourcePlural.toLowerCase()} available for your selected dates.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Normal flow - resources available (single selection mode)
  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
        Select your {config.labels.resourceSingular.toLowerCase()}
      </h2>
      <p className="mt-2 text-gray-600 dark:text-gray-300">
        Choose a specific {config.labels.resourceSingular.toLowerCase()} or let us assign the best available one.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
          <span className="font-medium">{selectedType?.name}</span>
          <span>&bull;</span>
          <span>{nights} night{nights !== 1 ? 's' : ''}</span>
          <span>&bull;</span>
          <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
          <span>&bull;</span>
          <span>
            {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Error Message */}
      {errors.resourceId && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-700 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          {errors.resourceId}
        </div>
      )}

      {/* Any Available Option */}
      <div className="mt-8">
        <button
          type="button"
          onClick={() => handleSelectResource(null, true)}
          className={`group w-full rounded-xl border-2 p-5 text-left transition-all hover:shadow-md ${
            bookingState.anyAvailable
              ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5'
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
          }`}
          aria-pressed={bookingState.anyAvailable}
        >
          <div className="flex items-start gap-4">
            <div
              className="rounded-lg p-3"
              style={{
                backgroundColor: bookingState.anyAvailable ? `${config.primaryColor}20` : '#f3f4f6',
                color: bookingState.anyAvailable ? config.primaryColor : '#6b7280',
              }}
            >
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Any Available {config.labels.resourceSingular}
                </h3>
                <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                  Recommended
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                We&apos;ll assign the best available {config.labels.resourceSingular.toLowerCase()} based on your preferences.
                You may be upgraded at no extra cost!
              </p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  From ${selectedType?.basePrice}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
              </div>
            </div>
            {bookingState.anyAvailable && (
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: config.primaryColor }}
              >
                <Check className="h-4 w-4" />
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Resource Cards */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Or choose a specific {config.labels.resourceSingular.toLowerCase()}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {allResources.map((resource) => {
            const isSelected = bookingState.resourceId === resource.id && !bookingState.anyAvailable;
            const isDisabled = !resource.isAvailable;
            const pricing = calculatePrice(resource.basePrice);

            return (
              <button
                key={resource.id}
                type="button"
                onClick={() => !isDisabled && handleSelectResource(resource.id, false)}
                disabled={isDisabled}
                className={`relative flex flex-col rounded-xl border-2 p-5 text-left transition-all ${
                  isDisabled
                    ? 'cursor-not-allowed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 opacity-60'
                    : isSelected
                    ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5 hover:shadow-md'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md'
                }`}
                aria-pressed={isSelected}
                aria-disabled={isDisabled}
              >
                {/* Selected Indicator */}
                {isSelected && (
                  <div
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    <Check className="h-4 w-4" />
                  </div>
                )}

                {/* Unavailable Badge */}
                {isDisabled && (
                  <div className="absolute -right-2 -top-2 rounded-full bg-gray-400 px-2 py-0.5 text-xs font-medium text-white">
                    Unavailable
                  </div>
                )}

                {/* Resource Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{resource.name}</h4>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {getAttributeDisplay(resource)}
                    </p>
                  </div>
                </div>

                {/* Capacity */}
                <div className="mt-3 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  <Users className="h-4 w-4" />
                  <span>Up to {resource.capacity} {config.labels.guestPlural.toLowerCase()}</span>
                </div>

                {/* Pricing */}
                <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-semibold text-gray-900 dark:text-white">
                        ${pricing.perNight}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        ${pricing.total.toFixed(2)}
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">total</span>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown (shown on selection) */}
                {isSelected && (
                  <div className="mt-3 space-y-1 border-t border-gray-100 dark:border-gray-700 pt-3 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex justify-between">
                      <span>${pricing.perNight} x {nights} nights</span>
                      <span>${pricing.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes & fees (8%)</span>
                      <span>${pricing.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span>${pricing.total.toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* No Resources Available */}
      {allResources.length === 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No {config.labels.resourcePlural.toLowerCase()} available</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Sorry, there are no {config.labels.resourcePlural.toLowerCase()} available for your selected dates.
            Please try different dates or a different {config.labels.resourceSingular.toLowerCase()} type.
          </p>
        </div>
      )}
    </div>
  );
}

// Export mock resources for other components
export { mockResources };

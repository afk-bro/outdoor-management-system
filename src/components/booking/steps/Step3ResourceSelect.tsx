'use client';

import { Check, MapPin, Users, AlertCircle, Sparkles } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';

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

interface Step3ResourceSelectProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step3ResourceSelect({
  config,
  bookingState,
  updateBookingState,
  errors,
}: Step3ResourceSelectProps) {
  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Filter resources by selected type and availability
  const availableResources = mockResources.filter(
    (r) => r.resourceTypeId === bookingState.resourceTypeId
  );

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

  // Handle resource selection
  const handleSelectResource = (resourceId: string | null, anyAvailable: boolean) => {
    updateBookingState({
      resourceId,
      anyAvailable,
    });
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

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Select your {config.labels.resourceSingular.toLowerCase()}
      </h2>
      <p className="mt-2 text-gray-600">
        Choose a specific {config.labels.resourceSingular.toLowerCase()} or let us assign the best available one.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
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
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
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
              : 'border-gray-200 bg-white hover:border-gray-300'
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
                <h3 className="font-semibold text-gray-900">
                  Any Available {config.labels.resourceSingular}
                </h3>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Recommended
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                We&apos;ll assign the best available {config.labels.resourceSingular.toLowerCase()} based on your preferences.
                You may be upgraded at no extra cost!
              </p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-lg font-semibold text-gray-900">
                  From ${selectedType?.basePrice}
                </span>
                <span className="text-sm text-gray-500">/night</span>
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
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          Or choose a specific {config.labels.resourceSingular.toLowerCase()}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {availableResources.map((resource) => {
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
                    ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-60'
                    : isSelected
                    ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5 hover:shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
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
                    <h4 className="font-semibold text-gray-900">{resource.name}</h4>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {getAttributeDisplay(resource)}
                    </p>
                  </div>
                </div>

                {/* Capacity */}
                <div className="mt-3 flex items-center gap-1 text-sm text-gray-500">
                  <Users className="h-4 w-4" />
                  <span>Up to {resource.capacity} {config.labels.guestPlural.toLowerCase()}</span>
                </div>

                {/* Pricing */}
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-semibold text-gray-900">
                        ${pricing.perNight}
                      </span>
                      <span className="text-sm text-gray-500">/night</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900">
                        ${pricing.total.toFixed(2)}
                      </span>
                      <span className="block text-xs text-gray-500">total</span>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown (shown on hover/selection) */}
                {(isSelected || false) && (
                  <div className="mt-3 space-y-1 border-t border-gray-100 pt-3 text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>${pricing.perNight} x {nights} nights</span>
                      <span>${pricing.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes & fees (8%)</span>
                      <span>${pricing.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium text-gray-900">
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
      {availableResources.length === 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 font-semibold text-gray-900">No {config.labels.resourcePlural.toLowerCase()} available</h3>
          <p className="mt-2 text-sm text-gray-500">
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

'use client';

import { Check, Tent, Anchor, Trees, AlertCircle } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';

// Mock resource types - in production, this would come from the database
const mockResourceTypes = [
  {
    id: 'campsite-tent',
    name: 'Tent Campsite',
    description: 'Perfect for tent camping with fire pit and picnic table',
    icon: 'tent',
    basePrice: 35,
    capacity: 6,
  },
  {
    id: 'campsite-rv',
    name: 'RV Site',
    description: 'Full hookups with water, electric, and sewer connections',
    icon: 'trees',
    basePrice: 55,
    capacity: 8,
  },
  {
    id: 'cabin',
    name: 'Rustic Cabin',
    description: 'Cozy cabin with basic amenities and scenic views',
    icon: 'trees',
    basePrice: 95,
    capacity: 4,
  },
];

interface Step2ResourceTypeProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step2ResourceType({
  config,
  bookingState,
  updateBookingState,
  errors,
}: Step2ResourceTypeProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'tent':
        return <Tent className="h-8 w-8" />;
      case 'anchor':
        return <Anchor className="h-8 w-8" />;
      default:
        return <Trees className="h-8 w-8" />;
    }
  };

  // Calculate number of nights for pricing display
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Choose your {config.labels.resourceSingular.toLowerCase()} type
      </h2>
      <p className="mt-2 text-gray-600">
        Select the type of {config.labels.resourceSingular.toLowerCase()} that best fits your needs.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <p className="text-sm text-gray-600">
          <span className="font-medium">{nights} night{nights !== 1 ? 's' : ''}</span>
          {' '}&bull;{' '}
          {bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}
          {' '}&bull;{' '}
          {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
        </p>
      </div>

      {/* Error Message */}
      {errors.resourceTypeId && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          {errors.resourceTypeId}
        </div>
      )}

      {/* Resource Type Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockResourceTypes.map((type) => {
          const isSelected = bookingState.resourceTypeId === type.id;
          const totalPrice = type.basePrice * nights;

          return (
            <button
              key={type.id}
              type="button"
              onClick={() => updateBookingState({ resourceTypeId: type.id })}
              className={`relative flex flex-col rounded-xl border-2 p-6 text-left transition-all hover:shadow-md ${
                isSelected
                  ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
              aria-pressed={isSelected}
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

              {/* Icon */}
              <div
                className="mb-4 inline-flex rounded-lg p-3"
                style={{
                  backgroundColor: isSelected ? `${config.primaryColor}20` : '#f3f4f6',
                  color: isSelected ? config.primaryColor : '#6b7280',
                }}
              >
                {getIcon(type.icon)}
              </div>

              {/* Name */}
              <h3 className="font-serif text-lg font-semibold text-gray-900">
                {type.name}
              </h3>

              {/* Description */}
              <p className="mt-1 flex-1 text-sm text-gray-500">
                {type.description}
              </p>

              {/* Capacity */}
              <p className="mt-3 text-xs text-gray-400">
                Up to {type.capacity} {config.labels.guestPlural.toLowerCase()}
              </p>

              {/* Price */}
              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-sm text-gray-500">
                  From{' '}
                  <span className="text-lg font-semibold text-gray-900">
                    ${type.basePrice}
                  </span>
                  /night
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Est. total: ${totalPrice} for {nights} night{nights !== 1 ? 's' : ''}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

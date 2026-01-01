'use client';

import { Plus, Minus, Package, ShoppingBag, AlertCircle } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';
import { mockResources } from './Step3ResourceSelect';

// Mock extras data - in production, this would come from the API
// Some extras are linked to specific resource types, others are available for all
export const mockExtras = [
  {
    id: 'extra-firewood',
    name: 'Firewood Bundle',
    description: 'One bundle of seasoned firewood for your campfire',
    price: 8,
    category: 'Supplies',
    imageUrl: null,
    resourceTypeIds: ['campsite-tent', 'campsite-rv'], // Available for campsites
    isActive: true,
    maxQuantity: 10,
  },
  {
    id: 'extra-camping-chairs',
    name: 'Camping Chairs (Set of 2)',
    description: 'Comfortable folding chairs for your campsite',
    price: 15,
    category: 'Equipment',
    imageUrl: null,
    resourceTypeIds: ['campsite-tent', 'campsite-rv'],
    isActive: true,
    maxQuantity: 3,
  },
  {
    id: 'extra-cooler',
    name: 'Cooler Rental',
    description: '48-quart cooler to keep your food and drinks cold',
    price: 12,
    category: 'Equipment',
    imageUrl: null,
    resourceTypeIds: ['campsite-tent', 'campsite-rv', 'cabin'],
    isActive: true,
    maxQuantity: 2,
  },
  {
    id: 'extra-breakfast',
    name: 'Breakfast Basket',
    description: 'Fresh pastries, fruit, and coffee delivered to your site',
    price: 25,
    category: 'Food & Beverage',
    imageUrl: null,
    resourceTypeIds: null, // Available for all resource types
    isActive: true,
    maxQuantity: 5,
  },
  {
    id: 'extra-smores',
    name: "S'mores Kit",
    description: 'Everything you need for the perfect campfire treat',
    price: 10,
    category: 'Food & Beverage',
    imageUrl: null,
    resourceTypeIds: ['campsite-tent', 'campsite-rv', 'cabin'],
    isActive: true,
    maxQuantity: 5,
  },
  {
    id: 'extra-late-checkout',
    name: 'Late Checkout (2pm)',
    description: 'Extend your checkout time from 11am to 2pm',
    price: 30,
    category: 'Services',
    imageUrl: null,
    resourceTypeIds: null, // Available for all
    isActive: true,
    maxQuantity: 1,
  },
  {
    id: 'extra-early-checkin',
    name: 'Early Check-in (11am)',
    description: 'Arrive early and start your stay at 11am instead of 3pm',
    price: 30,
    category: 'Services',
    imageUrl: null,
    resourceTypeIds: null, // Available for all
    isActive: true,
    maxQuantity: 1,
  },
  {
    id: 'extra-bedding',
    name: 'Premium Bedding Package',
    description: 'Fresh linens, pillows, and blankets for cabin stays',
    price: 35,
    category: 'Amenities',
    imageUrl: null,
    resourceTypeIds: ['cabin'], // Only for cabins
    isActive: true,
    maxQuantity: 1,
  },
  {
    id: 'extra-kayak',
    name: 'Kayak Rental (per day)',
    description: 'Single kayak with paddle and life jacket',
    price: 45,
    category: 'Recreation',
    imageUrl: null,
    resourceTypeIds: null, // Available for all
    isActive: true,
    maxQuantity: 4,
  },
  {
    id: 'extra-bikes',
    name: 'Bike Rental (per day)',
    description: 'Adult mountain bike with helmet',
    price: 25,
    category: 'Recreation',
    imageUrl: null,
    resourceTypeIds: null, // Available for all
    isActive: true,
    maxQuantity: 6,
  },
];

interface Step4ExtrasProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step4Extras({
  config,
  bookingState,
  updateBookingState,
}: Step4ExtrasProps) {
  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Get selected resource (if specific one chosen)
  const selectedResource = bookingState.resourceId
    ? mockResources.find((r) => r.id === bookingState.resourceId)
    : null;

  // Calculate number of nights
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  // Filter extras by resource type
  const availableExtras = mockExtras.filter((extra) => {
    if (!extra.isActive) return false;
    // If extra has no resourceTypeIds restriction, it's available for all
    if (!extra.resourceTypeIds) return true;
    // Otherwise, check if current resource type is in the list
    return extra.resourceTypeIds.includes(bookingState.resourceTypeId || '');
  });

  // Group extras by category
  const extrasByCategory = availableExtras.reduce((acc, extra) => {
    const category = extra.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(extra);
    return acc;
  }, {} as Record<string, typeof mockExtras>);

  // Get quantity for an extra
  const getExtraQuantity = (extraId: string): number => {
    const item = bookingState.extras.find((e) => e.id === extraId);
    return item?.quantity || 0;
  };

  // Update extra quantity
  const updateExtraQuantity = (extraId: string, quantity: number) => {
    const extra = mockExtras.find((e) => e.id === extraId);
    if (!extra) return;

    const newExtras = [...bookingState.extras];
    const existingIndex = newExtras.findIndex((e) => e.id === extraId);

    if (quantity <= 0) {
      // Remove the extra
      if (existingIndex !== -1) {
        newExtras.splice(existingIndex, 1);
      }
    } else {
      // Clamp quantity to max
      const clampedQuantity = Math.min(quantity, extra.maxQuantity);

      if (existingIndex !== -1) {
        newExtras[existingIndex] = { id: extraId, quantity: clampedQuantity };
      } else {
        newExtras.push({ id: extraId, quantity: clampedQuantity });
      }
    }

    updateBookingState({ extras: newExtras });
  };

  // Calculate base price for the stay
  const basePrice = selectedResource?.basePrice || selectedType?.basePrice || 0;
  const staySubtotal = basePrice * nights;

  // Calculate extras total
  const extrasTotal = bookingState.extras.reduce((total, item) => {
    const extra = mockExtras.find((e) => e.id === item.id);
    return total + (extra?.price || 0) * item.quantity;
  }, 0);

  // Calculate totals
  const subtotal = staySubtotal + extrasTotal;
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  // Count total extras items
  const totalExtrasCount = bookingState.extras.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Add extras to your stay
      </h2>
      <p className="mt-2 text-gray-600">
        Enhance your experience with optional add-ons and services.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
          <span className="font-medium">{selectedType?.name}</span>
          {selectedResource && (
            <>
              <span>&bull;</span>
              <span>{selectedResource.name}</span>
            </>
          )}
          {bookingState.anyAvailable && (
            <>
              <span>&bull;</span>
              <span className="text-amber-600">Any Available</span>
            </>
          )}
          <span>&bull;</span>
          <span>{nights} night{nights !== 1 ? 's' : ''}</span>
          <span>&bull;</span>
          <span>
            {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Extras Grid */}
      <div className="mt-8 space-y-8">
        {Object.entries(extrasByCategory).map(([category, extras]) => (
          <div key={category}>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              {category}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {extras.map((extra) => {
                const quantity = getExtraQuantity(extra.id);
                const isAdded = quantity > 0;

                return (
                  <div
                    key={extra.id}
                    className={`rounded-xl border-2 p-5 transition-all ${
                      isAdded
                        ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div
                        className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: isAdded ? `${config.primaryColor}20` : '#f3f4f6',
                          color: isAdded ? config.primaryColor : '#6b7280',
                        }}
                      >
                        <Package className="h-6 w-6" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900">{extra.name}</h4>
                        <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                          {extra.description}
                        </p>
                        <div className="mt-2 flex items-baseline gap-1">
                          <span className="text-lg font-semibold text-gray-900">
                            ${extra.price}
                          </span>
                          {extra.maxQuantity === 1 ? (
                            <span className="text-sm text-gray-500">one-time</span>
                          ) : (
                            <span className="text-sm text-gray-500">each</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="mt-4 flex items-center justify-between">
                      {!isAdded ? (
                        <button
                          type="button"
                          onClick={() => updateExtraQuantity(extra.id, 1)}
                          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                          style={{
                            backgroundColor: config.primaryColor,
                            color: 'white',
                          }}
                        >
                          <Plus className="h-4 w-4" />
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateExtraQuantity(extra.id, quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors hover:bg-gray-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-semibold text-gray-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateExtraQuantity(extra.id, quantity + 1)}
                            disabled={quantity >= extra.maxQuantity}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      {isAdded && (
                        <span className="text-sm font-medium text-gray-900">
                          ${(extra.price * quantity).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Max quantity hint */}
                    {isAdded && quantity >= extra.maxQuantity && (
                      <p className="mt-2 text-xs text-amber-600">
                        Maximum quantity reached
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* No Extras Available */}
      {availableExtras.length === 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 font-semibold text-gray-900">No extras available</h3>
          <p className="mt-2 text-sm text-gray-500">
            There are no additional extras available for your selected {config.labels.resourceSingular.toLowerCase()} type.
          </p>
        </div>
      )}

      {/* Price Summary */}
      <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Price Summary</h3>
        </div>

        <div className="mt-4 space-y-3">
          {/* Stay cost */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {selectedResource?.name || selectedType?.name || 'Stay'} x {nights} night{nights !== 1 ? 's' : ''}
            </span>
            <span className="font-medium text-gray-900">${staySubtotal.toFixed(2)}</span>
          </div>

          {/* Extras breakdown */}
          {bookingState.extras.length > 0 && (
            <>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Extras ({totalExtrasCount} item{totalExtrasCount !== 1 ? 's' : ''})</span>
                  <span className="font-medium text-gray-900">${extrasTotal.toFixed(2)}</span>
                </div>
                {/* Individual extras */}
                <div className="mt-2 space-y-1">
                  {bookingState.extras.map((item) => {
                    const extra = mockExtras.find((e) => e.id === item.id);
                    if (!extra) return null;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-xs text-gray-500"
                      >
                        <span>
                          {extra.name} {item.quantity > 1 ? `x ${item.quantity}` : ''}
                        </span>
                        <span>${(extra.price * item.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Subtotal */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Tax */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Taxes & fees (8%)</span>
            <span className="font-medium text-gray-900">${tax.toFixed(2)}</span>
          </div>

          {/* Total */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span
                className="text-xl font-bold"
                style={{ color: config.primaryColor }}
              >
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Skip Notice */}
      {bookingState.extras.length === 0 && (
        <p className="mt-4 text-center text-sm text-gray-500">
          <AlertCircle className="mr-1 inline h-4 w-4" />
          Extras are optional. You can continue without adding any.
        </p>
      )}
    </div>
  );
}

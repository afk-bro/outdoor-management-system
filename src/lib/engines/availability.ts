/**
 * Availability Engine
 *
 * Determines resource availability for date ranges considering bookings, blocks, and rules.
 * Rule precedence: resource_override > resource_type > org_default
 */

import type { Block, Booking, Resource, AvailabilityRule } from '@/types/database';
import type {
  AvailabilitySearchInput,
  AvailabilitySearchResult,
  AvailableResource,
  BlockedByInfo,
  AppliedRule,
  AvailabilityCalendarInput,
  AvailabilityCalendarResult,
  DayAvailability,
} from '@/types/engines';

// Mock data for demo purposes - in production this would come from Supabase
const MOCK_RESOURCES: Resource[] = [
  {
    id: 'res-a1',
    organization_id: 'org-1',
    resource_type_id: 'type-tent',
    name: 'Site A1',
    code: 'A1',
    capacity: 6,
    base_price: 35,
    attributes: { location: 'Lakefront', shade: 'Partial' },
    is_active: true,
    sort_order: 1,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'res-a2',
    organization_id: 'org-1',
    resource_type_id: 'type-tent',
    name: 'Site A2',
    code: 'A2',
    capacity: 4,
    base_price: 30,
    attributes: { location: 'Forest', shade: 'Full' },
    is_active: true,
    sort_order: 2,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'res-rv1',
    organization_id: 'org-1',
    resource_type_id: 'type-rv',
    name: 'RV Site 1',
    code: 'RV1',
    capacity: 8,
    base_price: 55,
    attributes: { hookups: '50 Amp', length: 40 },
    is_active: true,
    sort_order: 3,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

const MOCK_BOOKINGS: Pick<Booking, 'id' | 'organization_id' | 'start_at' | 'end_at' | 'status' | 'confirmation_number'>[] = [
  {
    id: 'booking-1',
    organization_id: 'org-1',
    start_at: '2026-01-05T00:00:00Z',
    end_at: '2026-01-10T00:00:00Z',
    status: 'confirmed',
    confirmation_number: 'BK-2026-001',
  },
  {
    id: 'booking-2',
    organization_id: 'org-1',
    start_at: '2026-01-15T00:00:00Z',
    end_at: '2026-01-18T00:00:00Z',
    status: 'confirmed',
    confirmation_number: 'BK-2026-002',
  },
];

// Maps bookings to resources
const MOCK_BOOKING_RESOURCES: { booking_id: string; resource_id: string }[] = [
  { booking_id: 'booking-1', resource_id: 'res-a1' },
  { booking_id: 'booking-2', resource_id: 'res-rv1' },
];

const MOCK_BLOCKS: Block[] = [
  {
    id: 'block-1',
    organization_id: 'org-1',
    resource_id: 'res-a1',
    start_at: '2026-01-20T00:00:00Z',
    end_at: '2026-01-25T00:00:00Z',
    type: 'maintenance',
    reason_code: 'repairs',
    notes: 'Site repairs',
    is_system_generated: false,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

const MOCK_AVAILABILITY_RULES: AvailabilityRule[] = [
  {
    id: 'rule-org',
    organization_id: 'org-1',
    name: 'Default Org Rule',
    min_duration: 2,
    priority: 1,
    is_active: true,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

/**
 * Check if two date ranges overlap
 */
function dateRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();

  // Ranges overlap if one starts before the other ends
  return s1 < e2 && s2 < e1;
}

/**
 * Get bookings that conflict with a date range for a specific resource
 */
function getConflictingBookings(
  resourceId: string,
  startAt: string,
  endAt: string,
  bookings: typeof MOCK_BOOKINGS,
  bookingResources: typeof MOCK_BOOKING_RESOURCES
): BlockedByInfo[] {
  const resourceBookingIds = bookingResources
    .filter(br => br.resource_id === resourceId)
    .map(br => br.booking_id);

  return bookings
    .filter(booking => {
      if (!resourceBookingIds.includes(booking.id)) return false;
      if (booking.status === 'cancelled' || booking.status === 'no_show') return false;
      return dateRangesOverlap(startAt, endAt, booking.start_at, booking.end_at);
    })
    .map(booking => ({
      type: 'booking' as const,
      entity_id: booking.id,
      reason: `Existing booking ${booking.confirmation_number}`,
      start_at: booking.start_at,
      end_at: booking.end_at,
    }));
}

/**
 * Get blocks that conflict with a date range for a specific resource
 */
function getConflictingBlocks(
  resourceId: string,
  resourceTypeId: string | undefined,
  startAt: string,
  endAt: string,
  blocks: Block[]
): BlockedByInfo[] {
  return blocks
    .filter(block => {
      // Check if block applies to this resource
      const appliesToResource =
        block.resource_id === resourceId || // Specific resource block
        block.resource_type_id === resourceTypeId || // Resource type block
        (!block.resource_id && !block.resource_type_id); // Org-wide block

      if (!appliesToResource) return false;

      return dateRangesOverlap(startAt, endAt, block.start_at, block.end_at);
    })
    .map(block => ({
      type: 'block' as const,
      entity_id: block.id,
      reason: `${block.type}: ${block.notes || block.reason_code || 'Blocked'}`,
      start_at: block.start_at,
      end_at: block.end_at,
    }));
}

/**
 * Resolve availability rules with precedence: resource > resource_type > org
 */
function resolveAvailabilityRule(
  resourceId: string | undefined,
  resourceTypeId: string | undefined,
  organizationId: string,
  rules: AvailabilityRule[]
): { rule: AvailabilityRule | null; appliedRules: AppliedRule[] } {
  const appliedRules: AppliedRule[] = [];

  // Filter active rules for this organization
  const orgRules = rules.filter(r => r.organization_id === organizationId && r.is_active);

  // Sort by priority (higher priority first) and specificity
  const sortedRules = orgRules.sort((a, b) => {
    // Resource-specific rules take precedence
    if (a.resource_id && !b.resource_id) return -1;
    if (!a.resource_id && b.resource_id) return 1;

    // Then resource-type rules
    if (a.resource_type_id && !b.resource_type_id) return -1;
    if (!a.resource_type_id && b.resource_type_id) return 1;

    // Then by priority
    return b.priority - a.priority;
  });

  // Find matching rule
  for (const rule of sortedRules) {
    const matchesResource = resourceId && rule.resource_id === resourceId;
    const matchesType = resourceTypeId && rule.resource_type_id === resourceTypeId;
    const isOrgWide = !rule.resource_id && !rule.resource_type_id;

    if (matchesResource || matchesType || isOrgWide) {
      const scope = matchesResource ? 'resource' : matchesType ? 'resource_type' : 'organization';
      appliedRules.push({
        rule_id: rule.id,
        rule_name: rule.name,
        rule_type: 'availability',
        scope,
      });
      return { rule, appliedRules };
    }
  }

  return { rule: null, appliedRules };
}

/**
 * Check availability for a date range
 */
export function checkAvailability(
  input: AvailabilitySearchInput,
  // Optional overrides for testing
  options?: {
    resources?: Resource[];
    bookings?: typeof MOCK_BOOKINGS;
    bookingResources?: typeof MOCK_BOOKING_RESOURCES;
    blocks?: Block[];
    availabilityRules?: AvailabilityRule[];
  }
): AvailabilitySearchResult {
  const resources = options?.resources || MOCK_RESOURCES;
  const bookings = options?.bookings || MOCK_BOOKINGS;
  const bookingResources = options?.bookingResources || MOCK_BOOKING_RESOURCES;
  const blocks = options?.blocks || MOCK_BLOCKS;
  const availabilityRules = options?.availabilityRules || MOCK_AVAILABILITY_RULES;

  const { organization_id, start_at, end_at, resource_type_id, resource_id, guest_count } = input;

  // Filter resources by organization and optionally by type
  let candidateResources = resources.filter(r => {
    if (r.organization_id !== organization_id) return false;
    if (!r.is_active) return false;
    if (resource_type_id && r.resource_type_id !== resource_type_id) return false;
    if (resource_id && r.id !== resource_id) return false;
    if (guest_count && r.capacity < guest_count) return false;
    return true;
  });

  const availableResources: AvailableResource[] = [];
  const allBlockedBy: BlockedByInfo[] = [];
  const allAppliedRules: AppliedRule[] = [];

  for (const resource of candidateResources) {
    // Check for conflicting bookings
    const conflictingBookings = getConflictingBookings(
      resource.id,
      start_at,
      end_at,
      bookings,
      bookingResources
    );

    // Check for conflicting blocks
    const conflictingBlocks = getConflictingBlocks(
      resource.id,
      resource.resource_type_id,
      start_at,
      end_at,
      blocks
    );

    // Resolve availability rules
    const { rule, appliedRules } = resolveAvailabilityRule(
      resource.id,
      resource.resource_type_id,
      organization_id,
      availabilityRules
    );

    // Check rule constraints
    const ruleViolations: BlockedByInfo[] = [];
    if (rule) {
      // Check minimum duration
      if (rule.min_duration) {
        const startDate = new Date(start_at);
        const endDate = new Date(end_at);
        const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        if (nights < rule.min_duration) {
          ruleViolations.push({
            type: 'rule',
            entity_id: rule.id,
            reason: `Minimum stay is ${rule.min_duration} nights`,
            start_at,
            end_at,
          });
        }
      }

      // Check maximum duration
      if (rule.max_duration) {
        const startDate = new Date(start_at);
        const endDate = new Date(end_at);
        const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        if (nights > rule.max_duration) {
          ruleViolations.push({
            type: 'rule',
            entity_id: rule.id,
            reason: `Maximum stay is ${rule.max_duration} nights`,
            start_at,
            end_at,
          });
        }
      }

      // Check lead time
      if (rule.lead_time_hours) {
        const now = new Date();
        const startDate = new Date(start_at);
        const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);
        if (hoursUntilStart < rule.lead_time_hours) {
          ruleViolations.push({
            type: 'rule',
            entity_id: rule.id,
            reason: `Bookings require ${rule.lead_time_hours} hours advance notice`,
            start_at,
            end_at,
          });
        }
      }
    }

    // Combine all conflicts
    const allConflicts = [...conflictingBookings, ...conflictingBlocks, ...ruleViolations];

    if (allConflicts.length === 0) {
      // Resource is available
      availableResources.push({
        resource_id: resource.id,
        resource_name: resource.name,
        resource_code: resource.code,
        resource_type_id: resource.resource_type_id,
        capacity: resource.capacity,
        base_price: resource.base_price,
        attributes: resource.attributes,
        availability_score: calculateAvailabilityScore(resource),
      });
    } else {
      allBlockedBy.push(...allConflicts);
    }

    allAppliedRules.push(...appliedRules);
  }

  // Sort available resources by score for recommendations
  availableResources.sort((a, b) => b.availability_score - a.availability_score);

  return {
    available: availableResources.length > 0,
    available_resources: availableResources,
    recommended_resource_id: availableResources[0]?.resource_id,
    blocked_by: allBlockedBy.length > 0 ? allBlockedBy : undefined,
    rules_applied: allAppliedRules,
  };
}

/**
 * Calculate availability score for resource ranking
 */
function calculateAvailabilityScore(resource: Resource): number {
  let score = 50; // Base score

  // Prefer resources with higher capacity
  score += resource.capacity * 2;

  // Prefer lower-priced resources
  score -= resource.base_price * 0.1;

  // Prefer resources earlier in sort order
  score -= resource.sort_order * 0.5;

  return Math.max(0, Math.min(100, score));
}

/**
 * Get availability calendar for a month (heatmap data)
 */
export function getAvailabilityCalendar(
  input: AvailabilityCalendarInput,
  options?: {
    resources?: Resource[];
    bookings?: typeof MOCK_BOOKINGS;
    bookingResources?: typeof MOCK_BOOKING_RESOURCES;
    blocks?: Block[];
  }
): AvailabilityCalendarResult {
  const resources = options?.resources || MOCK_RESOURCES;
  const bookings = options?.bookings || MOCK_BOOKINGS;
  const bookingResources = options?.bookingResources || MOCK_BOOKING_RESOURCES;
  const blocks = options?.blocks || MOCK_BLOCKS;

  const { organization_id, resource_type_id, month, year } = input;

  // Filter resources
  const candidateResources = resources.filter(r => {
    if (r.organization_id !== organization_id) return false;
    if (!r.is_active) return false;
    if (resource_type_id && r.resource_type_id !== resource_type_id) return false;
    return true;
  });

  const totalCount = candidateResources.length;
  const days: DayAvailability[] = [];

  // Get number of days in the month
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayStart = `${dateStr}T00:00:00Z`;
    const dayEnd = `${dateStr}T23:59:59Z`;

    let availableCount = 0;
    let isBlocked = false;
    let minPrice: number | undefined;

    for (const resource of candidateResources) {
      // Check for bookings on this day
      const hasBooking = bookings.some(booking => {
        const resourceBookings = bookingResources.filter(br => br.resource_id === resource.id);
        if (!resourceBookings.some(rb => rb.booking_id === booking.id)) return false;
        if (booking.status === 'cancelled' || booking.status === 'no_show') return false;
        return dateRangesOverlap(dayStart, dayEnd, booking.start_at, booking.end_at);
      });

      // Check for blocks on this day
      const hasBlock = blocks.some(block => {
        const appliesToResource =
          block.resource_id === resource.id ||
          block.resource_type_id === resource.resource_type_id ||
          (!block.resource_id && !block.resource_type_id);
        if (!appliesToResource) return false;
        return dateRangesOverlap(dayStart, dayEnd, block.start_at, block.end_at);
      });

      if (hasBlock) {
        isBlocked = true;
      }

      if (!hasBooking && !hasBlock) {
        availableCount++;
        if (minPrice === undefined || resource.base_price < minPrice) {
          minPrice = resource.base_price;
        }
      }
    }

    days.push({
      date: dateStr,
      available_count: availableCount,
      total_count: totalCount,
      availability_percent: totalCount > 0 ? Math.round((availableCount / totalCount) * 100) : 0,
      is_blocked: isBlocked && availableCount === 0,
      min_price: minPrice,
    });
  }

  return { days };
}

/**
 * Check if a specific resource is available for a date range
 * Convenience function for simpler use cases
 */
export function isResourceAvailable(
  resourceId: string,
  organizationId: string,
  startAt: string,
  endAt: string,
  options?: {
    resources?: Resource[];
    bookings?: typeof MOCK_BOOKINGS;
    bookingResources?: typeof MOCK_BOOKING_RESOURCES;
    blocks?: Block[];
    availabilityRules?: AvailabilityRule[];
  }
): { available: boolean; blockedBy?: BlockedByInfo[] } {
  const result = checkAvailability(
    {
      organization_id: organizationId,
      start_at: startAt,
      end_at: endAt,
      resource_id: resourceId,
    },
    options
  );

  return {
    available: result.available,
    blockedBy: result.blocked_by,
  };
}

// Export mock data for testing
export const mockData = {
  resources: MOCK_RESOURCES,
  bookings: MOCK_BOOKINGS,
  bookingResources: MOCK_BOOKING_RESOURCES,
  blocks: MOCK_BLOCKS,
  availabilityRules: MOCK_AVAILABILITY_RULES,
};

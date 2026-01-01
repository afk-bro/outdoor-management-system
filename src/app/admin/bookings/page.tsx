'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  ChevronDown,
  Eye,
  Edit,
  X as XIcon,
  Calendar,
  Download,
  CheckSquare,
} from 'lucide-react';

// Mock bookings data - more comprehensive for the list view
const mockBookings = [
  {
    id: 'b1',
    confirmationNumber: 'BK-2024-001',
    guestFirstName: 'John',
    guestLastName: 'Smith',
    guestEmail: 'john.smith@email.com',
    guestPhone: '(555) 123-4567',
    resourceId: '1',
    resourceName: 'Site A1',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 28),
    endDate: new Date(2026, 0, 2),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 450,
    amountPaid: 450,
    guestCount: 4,
    createdAt: new Date(2025, 11, 15),
  },
  {
    id: 'b2',
    confirmationNumber: 'BK-2024-002',
    guestFirstName: 'Sarah',
    guestLastName: 'Johnson',
    guestEmail: 'sarah.j@email.com',
    guestPhone: '(555) 234-5678',
    resourceId: '2',
    resourceName: 'Site A2',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 30),
    endDate: new Date(2026, 0, 4),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 550,
    amountPaid: 550,
    guestCount: 3,
    createdAt: new Date(2025, 11, 18),
  },
  {
    id: 'b3',
    confirmationNumber: 'BK-2024-003',
    guestFirstName: 'Mike',
    guestLastName: 'Wilson',
    guestEmail: 'mike.w@email.com',
    guestPhone: '(555) 345-6789',
    resourceId: '4',
    resourceName: 'RV Site 1',
    resourceTypeName: 'RV Site',
    startDate: new Date(2026, 0, 1),
    endDate: new Date(2026, 0, 5),
    status: 'pending',
    paymentStatus: 'deposit_paid',
    totalAmount: 320,
    amountPaid: 160,
    guestCount: 2,
    createdAt: new Date(2025, 11, 20),
  },
  {
    id: 'b4',
    confirmationNumber: 'BK-2024-004',
    guestFirstName: 'Emma',
    guestLastName: 'Davis',
    guestEmail: 'emma.davis@email.com',
    guestPhone: '(555) 456-7890',
    resourceId: '6',
    resourceName: 'Cabin 1',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2025, 11, 25),
    endDate: new Date(2025, 11, 30),
    status: 'active',
    paymentStatus: 'paid',
    totalAmount: 750,
    amountPaid: 750,
    guestCount: 6,
    createdAt: new Date(2025, 11, 10),
  },
  {
    id: 'b5',
    confirmationNumber: 'BK-2024-005',
    guestFirstName: 'David',
    guestLastName: 'Brown',
    guestEmail: 'david.b@email.com',
    guestPhone: '(555) 567-8901',
    resourceId: '3',
    resourceName: 'Site A3',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2026, 0, 10),
    endDate: new Date(2026, 0, 15),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 500,
    amountPaid: 500,
    guestCount: 4,
    createdAt: new Date(2025, 11, 22),
  },
  {
    id: 'b6',
    confirmationNumber: 'BK-2024-006',
    guestFirstName: 'Lisa',
    guestLastName: 'Anderson',
    guestEmail: 'lisa.a@email.com',
    guestPhone: '(555) 678-9012',
    resourceId: '5',
    resourceName: 'RV Site 2',
    resourceTypeName: 'RV Site',
    startDate: new Date(2026, 0, 8),
    endDate: new Date(2026, 0, 12),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 280,
    amountPaid: 280,
    guestCount: 2,
    createdAt: new Date(2025, 11, 25),
  },
  {
    id: 'b7',
    confirmationNumber: 'BK-2024-007',
    guestFirstName: 'Robert',
    guestLastName: 'Taylor',
    guestEmail: 'robert.t@email.com',
    guestPhone: '(555) 789-0123',
    resourceId: '7',
    resourceName: 'Cabin 2',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2026, 0, 3),
    endDate: new Date(2026, 0, 7),
    status: 'pending',
    paymentStatus: 'pending',
    totalAmount: 600,
    amountPaid: 0,
    guestCount: 5,
    createdAt: new Date(2025, 11, 28),
  },
  {
    id: 'b8',
    confirmationNumber: 'BK-2024-008',
    guestFirstName: 'Jennifer',
    guestLastName: 'Martinez',
    guestEmail: 'jennifer.m@email.com',
    guestPhone: '(555) 890-1234',
    resourceId: '1',
    resourceName: 'Site A1',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 20),
    endDate: new Date(2025, 11, 24),
    status: 'completed',
    paymentStatus: 'paid',
    totalAmount: 400,
    amountPaid: 400,
    guestCount: 3,
    createdAt: new Date(2025, 11, 5),
  },
  {
    id: 'b9',
    confirmationNumber: 'BK-2024-009',
    guestFirstName: 'William',
    guestLastName: 'Garcia',
    guestEmail: 'william.g@email.com',
    guestPhone: '(555) 901-2345',
    resourceId: '4',
    resourceName: 'RV Site 1',
    resourceTypeName: 'RV Site',
    startDate: new Date(2025, 11, 15),
    endDate: new Date(2025, 11, 18),
    status: 'cancelled',
    paymentStatus: 'refunded',
    totalAmount: 240,
    amountPaid: 0,
    guestCount: 2,
    createdAt: new Date(2025, 11, 1),
  },
  {
    id: 'b10',
    confirmationNumber: 'BK-2024-010',
    guestFirstName: 'Amanda',
    guestLastName: 'Thompson',
    guestEmail: 'amanda.t@email.com',
    guestPhone: '(555) 012-3456',
    resourceId: '6',
    resourceName: 'Cabin 1',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 20),
    status: 'confirmed',
    paymentStatus: 'deposit_paid',
    totalAmount: 875,
    amountPaid: 437.50,
    guestCount: 4,
    createdAt: new Date(2025, 11, 29),
  },
];

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const resourceTypeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'Tent Campsite', label: 'Tent Campsite' },
  { value: 'RV Site', label: 'RV Site' },
  { value: 'Rustic Cabin', label: 'Rustic Cabin' },
];

const paymentStatusColors: Record<string, { bg: string; text: string }> = {
  paid: { bg: 'bg-green-100', text: 'text-green-800' },
  deposit_paid: { bg: 'bg-blue-100', text: 'text-blue-800' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-800' },
  refunded: { bg: 'bg-gray-100', text: 'text-gray-800' },
};

const bookingStatusColors: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-amber-100', text: 'text-amber-800' },
  confirmed: { bg: 'bg-green-100', text: 'text-green-800' },
  active: { bg: 'bg-blue-100', text: 'text-blue-800' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-800' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-800' },
};

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export default function BookingsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('all');
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [sortField, _setSortField] = useState<string>('createdAt');
  const [sortDirection, _setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Filter and search bookings
  const filteredBookings = useMemo(() => {
    let result = [...mockBookings];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (booking) =>
          booking.guestFirstName.toLowerCase().includes(query) ||
          booking.guestLastName.toLowerCase().includes(query) ||
          booking.guestEmail.toLowerCase().includes(query) ||
          booking.confirmationNumber.toLowerCase().includes(query) ||
          booking.guestPhone.includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((booking) => booking.status === statusFilter);
    }

    // Resource type filter
    if (resourceTypeFilter !== 'all') {
      result = result.filter((booking) => booking.resourceTypeName === resourceTypeFilter);
    }

    // Sort
    result.sort((a, b) => {
      let aVal: string | number | Date = a[sortField as keyof typeof a] as string | number | Date;
      let bVal: string | number | Date = b[sortField as keyof typeof b] as string | number | Date;

      if (aVal instanceof Date && bVal instanceof Date) {
        aVal = aVal.getTime();
        bVal = bVal.getTime();
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      return sortDirection === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return result;
  }, [searchQuery, statusFilter, resourceTypeFilter, sortField, sortDirection]);

  const toggleBookingSelection = (bookingId: string) => {
    setSelectedBookings((prev) =>
      prev.includes(bookingId) ? prev.filter((id) => id !== bookingId) : [...prev, bookingId]
    );
  };

  const toggleAllSelections = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(filteredBookings.map((b) => b.id));
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setResourceTypeFilter('all');
  };

  const hasActiveFilters = searchQuery || statusFilter !== 'all' || resourceTypeFilter !== 'all';

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-sm text-gray-500">
            Manage all reservations ({filteredBookings.length} of {mockBookings.length})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e]">
            <Plus className="h-4 w-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mb-4 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1" style={{ maxWidth: '400px' }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or confirmation #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Resource Type Filter */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={resourceTypeFilter}
              onChange={(e) => setResourceTypeFilter(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {resourceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <XIcon className="h-4 w-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedBookings.length > 0 && (
        <div className="mb-4 flex items-center gap-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <span className="text-sm font-medium text-blue-800">
            {selectedBookings.length} booking{selectedBookings.length > 1 ? 's' : ''} selected
          </span>
          <button className="text-sm font-medium text-blue-700 hover:text-blue-900">
            Change Status
          </button>
          <button className="text-sm font-medium text-blue-700 hover:text-blue-900">
            Export Selected
          </button>
          <button
            onClick={() => setSelectedBookings([])}
            className="ml-auto text-sm text-blue-600 hover:text-blue-800"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedBookings.length === filteredBookings.length &&
                      filteredBookings.length > 0
                    }
                    onChange={toggleAllSelections}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Confirmation #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Guest
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Resource
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Dates
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Payment
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                  Amount
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBookings.map((booking) => {
                const statusColors = bookingStatusColors[booking.status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
                const paymentColors = paymentStatusColors[booking.paymentStatus] || { bg: 'bg-gray-100', text: 'text-gray-800' };

                return (
                  <tr
                    key={booking.id}
                    className={`hover:bg-gray-50 ${
                      selectedBookings.includes(booking.id) ? 'bg-blue-50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedBookings.includes(booking.id)}
                        onChange={() => toggleBookingSelection(booking.id)}
                        className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium text-gray-900">
                        {booking.confirmationNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">
                          {booking.guestFirstName} {booking.guestLastName}
                        </div>
                        <div className="text-sm text-gray-500">{booking.guestEmail}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">{booking.resourceName}</div>
                        <div className="text-sm text-gray-500">{booking.resourceTypeName}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        <div className="text-gray-900">{formatDate(booking.startDate)}</div>
                        <div className="text-gray-500">to {formatDate(booking.endDate)}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${statusColors.bg} ${statusColors.text}`}
                      >
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${paymentColors.bg} ${paymentColors.text}`}
                      >
                        {booking.paymentStatus === 'deposit_paid'
                          ? 'Deposit'
                          : booking.paymentStatus.charAt(0).toUpperCase() +
                            booking.paymentStatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">
                          {formatCurrency(booking.totalAmount)}
                        </div>
                        {booking.amountPaid < booking.totalAmount && (
                          <div className="text-gray-500">
                            Paid: {formatCurrency(booking.amountPaid)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          title="More actions"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="py-12 text-center">
              <CheckSquare className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-sm font-medium text-gray-900">No bookings found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {hasActiveFilters
                  ? 'Try adjusting your search or filters'
                  : 'Get started by creating a new booking'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-[#06251c] hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {filteredBookings.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {filteredBookings.length} of {mockBookings.length} bookings
          </p>
          <div className="flex items-center gap-2">
            <button
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              disabled
            >
              Previous
            </button>
            <button
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              disabled
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
} from 'lucide-react';

// Mock data for resources
const mockResources = [
  { id: '1', name: 'Site A1', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e' },
  { id: '2', name: 'Site A2', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e' },
  { id: '3', name: 'Site A3', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e' },
  { id: '4', name: 'RV Site 1', typeId: 'rv', typeName: 'RV Site', color: '#3b82f6' },
  { id: '5', name: 'RV Site 2', typeId: 'rv', typeName: 'RV Site', color: '#3b82f6' },
  { id: '6', name: 'Cabin 1', typeId: 'cabin', typeName: 'Rustic Cabin', color: '#f59e0b' },
  { id: '7', name: 'Cabin 2', typeId: 'cabin', typeName: 'Rustic Cabin', color: '#f59e0b' },
];

const resourceTypes = [
  { id: 'all', name: 'All Types' },
  { id: 'tent', name: 'Tent Campsite' },
  { id: 'rv', name: 'RV Site' },
  { id: 'cabin', name: 'Rustic Cabin' },
];

// Mock bookings data
const mockBookings = [
  {
    id: 'b1',
    resourceId: '1',
    guestName: 'John Smith',
    startDate: new Date(2025, 11, 28), // Dec 28, 2025
    endDate: new Date(2026, 0, 2), // Jan 2, 2026
    status: 'confirmed',
    confirmationNumber: 'BK-2024-001',
  },
  {
    id: 'b2',
    resourceId: '2',
    guestName: 'Sarah Johnson',
    startDate: new Date(2025, 11, 30), // Dec 30
    endDate: new Date(2026, 0, 4), // Jan 4
    status: 'confirmed',
    confirmationNumber: 'BK-2024-002',
  },
  {
    id: 'b3',
    resourceId: '4',
    guestName: 'Mike Wilson',
    startDate: new Date(2026, 0, 1), // Jan 1
    endDate: new Date(2026, 0, 5), // Jan 5
    status: 'pending',
    confirmationNumber: 'BK-2024-003',
  },
  {
    id: 'b4',
    resourceId: '6',
    guestName: 'Emma Davis',
    startDate: new Date(2025, 11, 25), // Dec 25
    endDate: new Date(2025, 11, 30), // Dec 30
    status: 'active',
    confirmationNumber: 'BK-2024-004',
  },
  {
    id: 'b5',
    resourceId: '3',
    guestName: 'David Brown',
    startDate: new Date(2026, 0, 10), // Jan 10
    endDate: new Date(2026, 0, 15), // Jan 15
    status: 'confirmed',
    confirmationNumber: 'BK-2024-005',
  },
  {
    id: 'b6',
    resourceId: '5',
    guestName: 'Lisa Anderson',
    startDate: new Date(2026, 0, 8), // Jan 8
    endDate: new Date(2026, 0, 12), // Jan 12
    status: 'confirmed',
    confirmationNumber: 'BK-2024-006',
  },
  {
    id: 'b7',
    resourceId: '7',
    guestName: 'Robert Taylor',
    startDate: new Date(2026, 0, 3), // Jan 3
    endDate: new Date(2026, 0, 7), // Jan 7
    status: 'pending',
    confirmationNumber: 'BK-2024-007',
  },
];

// Mock blocks data
const mockBlocks = [
  {
    id: 'bl1',
    resourceId: '1',
    startDate: new Date(2026, 0, 5), // Jan 5
    endDate: new Date(2026, 0, 8), // Jan 8
    type: 'maintenance',
    reason: 'Site repairs',
  },
  {
    id: 'bl2',
    resourceId: '4',
    startDate: new Date(2026, 0, 15), // Jan 15
    endDate: new Date(2026, 0, 18), // Jan 18
    type: 'closure',
    reason: 'Weather damage',
  },
];

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  confirmed: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  active: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' },
};

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedResourceType, setSelectedResourceType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);

  // Calculate days in month
  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];

    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d));
    }

    return days;
  }, [currentDate]);

  // Filter resources by type
  const filteredResources = useMemo(() => {
    return mockResources.filter((resource) => {
      if (selectedResourceType !== 'all' && resource.typeId !== selectedResourceType) {
        return false;
      }
      return true;
    });
  }, [selectedResourceType]);

  // Filter bookings by search query
  const filteredBookings = useMemo(() => {
    if (!searchQuery) return mockBookings;
    const query = searchQuery.toLowerCase();
    return mockBookings.filter(
      (booking) =>
        booking.guestName.toLowerCase().includes(query) ||
        booking.confirmationNumber.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Calculate booking position and width
  const getBookingStyle = (booking: typeof mockBookings[0], days: Date[]) => {
    const monthStart = days[0];
    const monthEnd = days[days.length - 1];

    // Clamp booking dates to month boundaries
    const effectiveStart = new Date(Math.max(booking.startDate.getTime(), monthStart.getTime()));
    const effectiveEnd = new Date(Math.min(booking.endDate.getTime(), monthEnd.getTime()));

    // Check if booking is visible in this month
    if (effectiveStart > monthEnd || effectiveEnd < monthStart) {
      return null;
    }

    // Calculate start column (1-indexed for grid)
    const startCol = Math.floor(
      (effectiveStart.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    // Calculate span (number of days)
    const span = Math.floor(
      (effectiveEnd.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    return {
      gridColumnStart: startCol,
      gridColumnEnd: `span ${span}`,
    };
  };

  // Calculate block position and width
  const getBlockStyle = (block: typeof mockBlocks[0], days: Date[]) => {
    const monthStart = days[0];
    const monthEnd = days[days.length - 1];

    const effectiveStart = new Date(Math.max(block.startDate.getTime(), monthStart.getTime()));
    const effectiveEnd = new Date(Math.min(block.endDate.getTime(), monthEnd.getTime()));

    if (effectiveStart > monthEnd || effectiveEnd < monthStart) {
      return null;
    }

    const startCol = Math.floor(
      (effectiveStart.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    const span = Math.floor(
      (effectiveEnd.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    return {
      gridColumnStart: startCol,
      gridColumnEnd: `span ${span}`,
    };
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-sm text-gray-500">View and manage bookings across all resources</p>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e]">
            <Plus className="h-4 w-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mb-4 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={goToPreviousMonth}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>

          <button
            onClick={goToToday}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Today
          </button>

          <button
            onClick={goToNextMonth}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>

          <h2 className="ml-4 text-lg font-semibold text-gray-900">{monthName}</h2>
        </div>

        {/* Center: View Mode Toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
          <button
            onClick={() => setViewMode('month')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'month'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Month</span>
            <LayoutGrid className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'week'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Week</span>
            <CalendarIcon className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('day')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'day'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Day</span>
            <List className="h-4 w-4 sm:hidden" />
          </button>
        </div>

        {/* Right: Filters and Search */}
        <div className="flex items-center gap-2">
          {/* Resource Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={selectedResourceType}
              onChange={(e) => setSelectedResourceType(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {resourceTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              style={{ width: '200px' }}
            />
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {/* Scrollable container */}
        <div className="overflow-x-auto">
          <div style={{ minWidth: `${daysInMonth.length * 40 + 150}px` }}>
            {/* Header Row - Dates */}
            <div
              className="grid border-b border-gray-200 bg-gray-50"
              style={{
                gridTemplateColumns: `150px repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
              }}
            >
              {/* Resource column header */}
              <div className="sticky left-0 z-10 border-r border-gray-200 bg-gray-50 px-3 py-2">
                <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Resources
                </span>
              </div>

              {/* Date headers */}
              {daysInMonth.map((day, index) => {
                const dayOfWeek = day.toLocaleDateString('en-US', { weekday: 'short' });
                const dayNum = day.getDate();
                const today = isToday(day);

                return (
                  <div
                    key={index}
                    className={`border-r border-gray-100 px-1 py-2 text-center ${
                      today ? 'bg-[#06251c]/5' : ''
                    }`}
                  >
                    <div className="text-xs text-gray-500">{dayOfWeek}</div>
                    <div
                      className={`text-sm font-medium ${
                        today
                          ? 'flex h-6 w-6 mx-auto items-center justify-center rounded-full bg-[#06251c] text-white'
                          : 'text-gray-900'
                      }`}
                    >
                      {dayNum}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Resource Rows */}
            {filteredResources.map((resource) => {
              const resourceBookings = filteredBookings.filter(
                (b) => b.resourceId === resource.id
              );
              const resourceBlocks = mockBlocks.filter((b) => b.resourceId === resource.id);

              return (
                <div
                  key={resource.id}
                  className="grid border-b border-gray-100"
                  style={{
                    gridTemplateColumns: `150px repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                  }}
                >
                  {/* Resource name cell */}
                  <div className="sticky left-0 z-10 flex items-center gap-2 border-r border-gray-200 bg-white px-3 py-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: resource.color }}
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{resource.name}</div>
                      <div className="text-xs text-gray-500">{resource.typeName}</div>
                    </div>
                  </div>

                  {/* Calendar cells - relative container for bookings */}
                  <div
                    className="relative col-span-full col-start-2 grid"
                    style={{
                      gridTemplateColumns: `repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                    }}
                  >
                    {/* Day cells */}
                    {daysInMonth.map((day, index) => (
                      <div
                        key={index}
                        className={`h-16 border-r border-gray-100 ${
                          isToday(day) ? 'bg-[#06251c]/5' : ''
                        } hover:bg-gray-50 cursor-pointer`}
                      />
                    ))}

                    {/* Booking bars */}
                    <div
                      className="absolute inset-0 grid pointer-events-none"
                      style={{
                        gridTemplateColumns: `repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                      }}
                    >
                      {resourceBookings.map((booking) => {
                        const style = getBookingStyle(booking, daysInMonth);
                        if (!style) return null;

                        const colors = statusColors[booking.status] || statusColors.confirmed;

                        return (
                          <div
                            key={booking.id}
                            className={`pointer-events-auto flex items-center m-1 rounded-md border px-2 py-1 text-xs font-medium cursor-pointer truncate ${colors.bg} ${colors.text} ${colors.border} ${
                              selectedBooking === booking.id ? 'ring-2 ring-[#06251c]' : ''
                            }`}
                            style={style}
                            onClick={() =>
                              setSelectedBooking(
                                selectedBooking === booking.id ? null : booking.id
                              )
                            }
                            title={`${booking.guestName} - ${booking.confirmationNumber}`}
                          >
                            <span className="truncate">{booking.guestName}</span>
                          </div>
                        );
                      })}

                      {/* Block bars */}
                      {resourceBlocks.map((block) => {
                        const style = getBlockStyle(block, daysInMonth);
                        if (!style) return null;

                        return (
                          <div
                            key={block.id}
                            className="pointer-events-auto flex items-center m-1 rounded-md border border-dashed border-gray-400 bg-gray-200/50 px-2 py-1 text-xs font-medium text-gray-600 cursor-pointer truncate"
                            style={{
                              ...style,
                              backgroundImage:
                                'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.05) 5px, rgba(0,0,0,0.05) 10px)',
                            }}
                            title={`${block.type}: ${block.reason}`}
                          >
                            <span className="truncate">{block.type}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        <span className="font-medium text-gray-700">Status:</span>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-green-100 border border-green-300" />
          <span className="text-gray-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300" />
          <span className="text-gray-600">Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-blue-100 border border-blue-300" />
          <span className="text-gray-600">Active</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className="h-3 w-3 rounded-sm border border-dashed border-gray-400 bg-gray-200"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
            }}
          />
          <span className="text-gray-600">Block</span>
        </div>
      </div>
    </div>
  );
}

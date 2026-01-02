'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  DollarSign,
  AlertTriangle,
  ChevronRight,
  Clock,
  MapPin,
  CalendarPlus,
  Square,
  Search,
  X,
  FileText,
  User,
  MapPinned,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useOrgSettings } from '@/lib/context/org-settings';
import { formatDateInTimezone, getTimezoneDisplay } from '@/lib/utils';

// Demo data for the dashboard
const demoStats = {
  today: {
    checkIns: 4,
    checkOuts: 2,
    active: 12,
    newBookings: 3,
  },
  occupancy: {
    current: 68,
    change: 5.2,
    byType: [
      { name: 'Tent Campsites', occupancy: 75, total: 20, occupied: 15 },
      { name: 'RV Sites', occupancy: 60, total: 10, occupied: 6 },
      { name: 'Rustic Cabins', occupancy: 80, total: 5, occupied: 4 },
    ],
  },
  revenue: {
    today: 1250,
    week: 8750,
    month: 34500,
    outstanding: 2150,
    change: 12.5,
  },
  pendingActions: [
    { type: 'pending', count: 3, label: 'Pending Bookings' },
    { type: 'unassigned', count: 2, label: 'Unassigned Bookings' },
    { type: 'payment', count: 1, label: 'Payment Failures' },
    { type: 'blocks', count: 2, label: 'Upcoming Blocks' },
  ],
  recentActivity: [
    { id: 1, action: 'Booking created', entity: '#BK-2024-001', user: 'John Smith', time: '5 min ago' },
    { id: 2, action: 'Payment received', entity: '#BK-2024-002', user: 'Sarah Johnson', time: '12 min ago' },
    { id: 3, action: 'Check-in completed', entity: '#BK-2024-003', user: 'Mike Wilson', time: '1 hour ago' },
    { id: 4, action: 'Booking modified', entity: '#BK-2024-004', user: 'Emma Davis', time: '2 hours ago' },
    { id: 5, action: 'Block created', entity: 'Site A5', user: 'Admin', time: '3 hours ago' },
  ],
  forecast: [
    { day: 'Mon', occupancy: 65 },
    { day: 'Tue', occupancy: 72 },
    { day: 'Wed', occupancy: 78 },
    { day: 'Thu', occupancy: 82 },
    { day: 'Fri', occupancy: 90 },
    { day: 'Sat', occupancy: 95 },
    { day: 'Sun', occupancy: 85 },
  ],
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats] = useState(demoStats);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Get organization settings including timezone
  const { settings: orgSettings } = useOrgSettings();
  const timezone = orgSettings.timezone;
  const timezoneInfo = getTimezoneDisplay(timezone);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    href: string;
  }[]>([]);
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Comprehensive searchable data
  const searchableBookings = [
    { id: 'b1', confirmationNumber: 'BK-2024-001', guestName: 'John Smith', email: 'john.smith@email.com', phone: '(555) 123-4567', resource: 'Site A1', resourceType: 'Tent Campsite' },
    { id: 'b2', confirmationNumber: 'BK-2024-002', guestName: 'Sarah Johnson', email: 'sarah.j@email.com', phone: '(555) 234-5678', resource: 'Cabin 1', resourceType: 'Rustic Cabin' },
    { id: 'b3', confirmationNumber: 'BK-2024-003', guestName: 'Mike Wilson', email: 'mike.w@email.com', phone: '(555) 345-6789', resource: 'RV Site 1', resourceType: 'RV Site' },
    { id: 'b4', confirmationNumber: 'BK-2024-004', guestName: 'Emma Davis', email: 'emma.davis@email.com', phone: '(555) 456-7890', resource: 'Cabin 1', resourceType: 'Rustic Cabin' },
    { id: 'b5', confirmationNumber: 'BK-2024-005', guestName: 'David Brown', email: 'david.b@email.com', phone: '(555) 567-8901', resource: 'Site A3', resourceType: 'Tent Campsite' },
    { id: 'b6', confirmationNumber: 'BK-2024-006', guestName: 'Lisa Anderson', email: 'lisa.a@email.com', phone: '(555) 678-9012', resource: 'RV Site 2', resourceType: 'RV Site' },
    { id: 'b7', confirmationNumber: 'BK-2024-007', guestName: 'Robert Taylor', email: 'robert.t@email.com', phone: '(555) 789-0123', resource: 'Cabin 2', resourceType: 'Rustic Cabin' },
    { id: 'b8', confirmationNumber: 'BK-2024-008', guestName: 'Jennifer Martinez', email: 'jennifer.m@email.com', phone: '(555) 890-1234', resource: 'Site A1', resourceType: 'Tent Campsite' },
    { id: 'b9', confirmationNumber: 'BK-2024-009', guestName: 'William Garcia', email: 'william.g@email.com', phone: '(555) 901-2345', resource: 'RV Site 1', resourceType: 'RV Site' },
    { id: 'b10', confirmationNumber: 'BK-2024-010', guestName: 'Amanda Thompson', email: 'amanda.t@email.com', phone: '(555) 012-3456', resource: 'Cabin 1', resourceType: 'Rustic Cabin' },
    { id: 'b11', confirmationNumber: 'BK-2024-011', guestName: 'Michael Williams', email: 'michael.williams@email.com', phone: '(555) 111-1011', resource: 'Site A1', resourceType: 'Tent Campsite' },
    { id: 'b12', confirmationNumber: 'BK-2024-012', guestName: 'Sarah Jones', email: 'sarah.jones@email.com', phone: '(555) 112-1012', resource: 'Site A2', resourceType: 'Tent Campsite' },
  ];

  const searchableResources = [
    { id: 'r1', name: 'Site A1', type: 'Tent Campsite', code: 'A1' },
    { id: 'r2', name: 'Site A2', type: 'Tent Campsite', code: 'A2' },
    { id: 'r3', name: 'Site A3', type: 'Tent Campsite', code: 'A3' },
    { id: 'r4', name: 'RV Site 1', type: 'RV Site', code: 'RV01' },
    { id: 'r5', name: 'RV Site 2', type: 'RV Site', code: 'RV02' },
    { id: 'r6', name: 'Cabin 1', type: 'Rustic Cabin', code: 'CAB1' },
    { id: 'r7', name: 'Cabin 2', type: 'Rustic Cabin', code: 'CAB2' },
  ];

  // Search handler
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    const q = query.toLowerCase();
    const results: typeof searchResults = [];

    // Search bookings by confirmation number, guest name, email, phone
    searchableBookings.forEach(booking => {
      if (
        booking.confirmationNumber.toLowerCase().includes(q) ||
        booking.guestName.toLowerCase().includes(q) ||
        booking.email.toLowerCase().includes(q) ||
        booking.phone.includes(q) ||
        booking.resource.toLowerCase().includes(q)
      ) {
        results.push({
          id: booking.id,
          type: 'booking',
          title: `#${booking.confirmationNumber}`,
          subtitle: `${booking.guestName} - ${booking.resource}`,
          href: `/admin/bookings?search=${encodeURIComponent(booking.confirmationNumber)}`,
        });
      }
    });

    // Search resources by name, type, or code
    searchableResources.forEach(resource => {
      if (
        resource.name.toLowerCase().includes(q) ||
        resource.type.toLowerCase().includes(q) ||
        resource.code.toLowerCase().includes(q)
      ) {
        results.push({
          id: resource.id,
          type: 'resource',
          title: resource.name,
          subtitle: resource.type,
          href: '/admin/resources',
        });
      }
    });

    // Also add guest results for unique guests
    const addedGuests = new Set<string>();
    searchableBookings.forEach(booking => {
      if (
        (booking.guestName.toLowerCase().includes(q) ||
         booking.email.toLowerCase().includes(q) ||
         booking.phone.includes(q)) &&
        !addedGuests.has(booking.email)
      ) {
        addedGuests.add(booking.email);
        results.push({
          id: `guest-${booking.id}`,
          type: 'guest',
          title: booking.guestName,
          subtitle: booking.email,
          href: `/admin/bookings?search=${encodeURIComponent(booking.guestName)}`,
        });
      }
    });

    // Limit results to prevent overwhelming UI
    setSearchResults(results.slice(0, 10));
  };

  // Close search on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSearch(false);
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <p className="text-gray-500 dark:text-gray-400">
              {formatDateInTimezone(currentTime, timezone, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300" title={`All times displayed in ${timezoneInfo.name}`}>
              <Clock className="h-3 w-3" />
              {timezoneInfo.abbr}
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <Link
            href="/admin/bookings?action=new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#b8974a]"
          >
            <CalendarPlus className="h-4 w-4" />
            New Booking
          </Link>
          <Link
            href="/admin/blocks?action=new"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <Square className="h-4 w-4" />
            New Block
          </Link>
          <button
            onClick={() => setShowSearch(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Today Summary */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Today Summary</h3>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Link href="/admin/bookings?filter=check-in-today" className="group">
              <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                {stats.today.checkIns}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Check-ins</p>
            </Link>
            <Link href="/admin/bookings?filter=check-out-today" className="group">
              <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                {stats.today.checkOuts}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Check-outs</p>
            </Link>
            <Link href="/admin/bookings?filter=active" className="group">
              <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                {stats.today.active}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
            </Link>
            <Link href="/admin/bookings?filter=new-today" className="group">
              <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                {stats.today.newBookings}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">New today</p>
            </Link>
          </div>
        </div>

        {/* Occupancy */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Occupancy</h3>
            <MapPin className="h-5 w-5 text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats.occupancy.current}%
              </span>
              <span className={`flex items-center text-sm ${stats.occupancy.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {stats.occupancy.change >= 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(stats.occupancy.change)}%
              </span>
            </div>
            {/* Mini bar chart */}
            <div className="mt-4 space-y-2">
              {stats.occupancy.byType.map((type) => (
                <div key={type.name} className="text-xs">
                  <div className="flex justify-between text-gray-500 dark:text-gray-400">
                    <span>{type.name}</span>
                    <span>{type.occupied}/{type.total}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700">
                    <div
                      className="h-1.5 rounded-full bg-[#06251c] dark:bg-[#c8a75a]"
                      style={{ width: `${type.occupancy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Revenue</h3>
            <DollarSign className="h-5 w-5 text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                ${stats.revenue.today.toLocaleString()}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">today</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  ${stats.revenue.week.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">This week</p>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  ${stats.revenue.month.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
              </div>
            </div>
            <Link
              href="/admin/bookings?filter=outstanding"
              className="mt-4 flex items-center justify-between rounded-lg bg-amber-50 p-2 text-sm text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50"
            >
              <span>Outstanding: ${stats.revenue.outstanding.toLocaleString()}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Pending Actions */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Actions</h3>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-4 space-y-3">
            {stats.pendingActions.map((action) => (
              <Link
                key={action.type}
                href={`/admin/bookings?filter=${action.type}`}
                className="flex items-center justify-between rounded-lg p-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <span className="text-gray-700 dark:text-gray-300">{action.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  action.type === 'payment'
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {action.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 7-Day Forecast */}
        <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">7-Day Occupancy Forecast</h3>
            <Link
              href="/admin/reports/occupancy"
              className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
            >
              View report
            </Link>
          </div>
          <div className="mt-6 flex h-40 items-end justify-between gap-2">
            {stats.forecast.map((day) => (
              <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative w-full">
                  <div
                    className="w-full rounded-t bg-[#06251c] transition-all hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:hover:bg-[#b8974a]"
                    style={{ height: `${day.occupancy * 1.4}px` }}
                  />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{day.day}</span>
                <span className="text-xs font-medium text-gray-900 dark:text-white">{day.occupancy}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">Recent Activity</h3>
            <Link
              href="/admin/audit-log"
              className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-4">
            {stats.recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0 dark:border-gray-700"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                  <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">
                    {activity.action}{' '}
                    <span className="font-medium text-[#06251c] dark:text-[#c8a75a]">{activity.entity}</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {activity.user} • {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {showSearch && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998] bg-black/50"
            onClick={() => setShowSearch(false)}
            aria-hidden="true"
          />
          {/* Modal */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-modal-title"
            className="fixed z-[9999]"
            style={{ left: '50%', top: '15vh', transform: 'translateX(-50%)', width: '100%', maxWidth: '512px', padding: '0 16px' }}
          >
            <div className="rounded-xl bg-white shadow-2xl dark:bg-gray-800">
              <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
                <label htmlFor="global-search" className="sr-only" id="search-modal-title">Search bookings, resources, guests</label>
                <input
                  id="global-search"
                  type="text"
                  placeholder="Search bookings, resources, guests..."
                  className="flex-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0 dark:text-white dark:placeholder-gray-500"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  autoFocus
                  aria-describedby="search-instructions"
                />
                <button
                  onClick={() => setShowSearch(false)}
                  className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                  aria-label="Close search"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {searchQuery.length < 2 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    Type at least 2 characters to search
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    No results found for &quot;{searchQuery}&quot;
                  </div>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => {
                          setShowSearch(false);
                          router.push(result.href);
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                          {result.type === 'booking' && <FileText className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                          {result.type === 'resource' && <MapPinned className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                          {result.type === 'guest' && <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate dark:text-white">
                            {result.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate dark:text-gray-400">
                            {result.subtitle}
                          </p>
                        </div>
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 capitalize dark:bg-gray-700 dark:text-gray-400">
                          {result.type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div id="search-instructions" className="flex items-center justify-between border-t border-gray-200 px-4 py-2 text-xs text-gray-400 dark:border-gray-700">
                <span>Press ESC to close</span>
                <span>⌘K to search</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

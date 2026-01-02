'use client';

import { useState } from 'react';
import {
  BarChart3,
  DollarSign,
  Download,
  Calendar,
  TrendingUp,
  Users,
  Tent,
  Truck,
  Home,
  FileText,
  ArrowRight,
  Target,
  GitCompare,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import Link from 'next/link';
import { useLabels } from '@/lib/context/org-settings';

// Report types
const reportTypes = [
  {
    id: 'occupancy',
    name: 'Occupancy Report',
    description: 'View occupancy rates by date range and resource type',
    icon: BarChart3,
    color: '#3b82f6',
  },
  {
    id: 'revenue',
    name: 'Revenue Report',
    description: 'Financial breakdown by period and payment method',
    icon: DollarSign,
    color: '#22c55e',
  },
  {
    id: 'booking-sources',
    name: 'Booking Sources',
    description: 'Analyze where your bookings come from for marketing insights',
    icon: Target,
    color: '#8b5cf6',
    isLink: true,
    href: '/admin/reports/booking-sources',
  },
];

// Mock occupancy data for current year
const mockOccupancyData = {
  overall: 72,
  change: 5.2,
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', occupancy: 78, available: 3, total: 14, color: '#22c55e' },
    { id: 'rv', name: 'RV Sites', occupancy: 65, available: 4, total: 10, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabins', occupancy: 80, available: 1, total: 5, color: '#f59e0b' },
  ],
  dailyData: [
    { date: '2025-01-01', occupancy: 68, bookings: 21, revenue: 2450 },
    { date: '2025-01-02', occupancy: 72, bookings: 22, revenue: 2680 },
    { date: '2025-01-03', occupancy: 85, bookings: 26, revenue: 3200 },
    { date: '2025-01-04', occupancy: 90, bookings: 27, revenue: 3450 },
    { date: '2025-01-05', occupancy: 88, bookings: 26, revenue: 3380 },
    { date: '2025-01-06', occupancy: 75, bookings: 23, revenue: 2890 },
    { date: '2025-01-07', occupancy: 62, bookings: 19, revenue: 2150 },
  ],
};

// Mock occupancy data for previous year (for YoY comparison)
const mockPreviousYearOccupancyData = {
  overall: 65,
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', occupancy: 70, available: 4, total: 14, color: '#22c55e' },
    { id: 'rv', name: 'RV Sites', occupancy: 58, available: 4, total: 10, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabins', occupancy: 72, available: 1, total: 5, color: '#f59e0b' },
  ],
  dailyData: [
    { date: '2024-01-01', occupancy: 60, bookings: 18, revenue: 2100 },
    { date: '2024-01-02', occupancy: 64, bookings: 19, revenue: 2280 },
    { date: '2024-01-03', occupancy: 75, bookings: 23, revenue: 2750 },
    { date: '2024-01-04', occupancy: 82, bookings: 25, revenue: 3050 },
    { date: '2024-01-05', occupancy: 78, bookings: 24, revenue: 2900 },
    { date: '2024-01-06', occupancy: 68, bookings: 21, revenue: 2500 },
    { date: '2024-01-07', occupancy: 55, bookings: 17, revenue: 1850 },
  ],
};

// Mock revenue data for current year
const mockRevenueData = {
  total: 34500,
  change: 12.3,
  breakdown: {
    stays: 28500,
    extras: 4200,
    fees: 1800,
  },
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', revenue: 12500, bookings: 45 },
    { id: 'rv', name: 'RV Sites', revenue: 14200, bookings: 32 },
    { id: 'cabin', name: 'Rustic Cabins', revenue: 7800, bookings: 15 },
  ],
  byPaymentMethod: [
    { method: 'Credit Card', amount: 28750, percent: 83 },
    { method: 'Debit Card', amount: 4150, percent: 12 },
    { method: 'Cash', amount: 1600, percent: 5 },
  ],
  refunds: 850,
  pending: 2150,
};

// Mock revenue data for previous year (for YoY comparison)
const mockPreviousYearRevenueData = {
  total: 29800,
  breakdown: {
    stays: 24500,
    extras: 3600,
    fees: 1700,
  },
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', revenue: 10200, bookings: 38 },
    { id: 'rv', name: 'RV Sites', revenue: 12400, bookings: 28 },
    { id: 'cabin', name: 'Rustic Cabins', revenue: 7200, bookings: 14 },
  ],
  byPaymentMethod: [
    { method: 'Credit Card', amount: 24350, percent: 82 },
    { method: 'Debit Card', amount: 3870, percent: 13 },
    { method: 'Cash', amount: 1580, percent: 5 },
  ],
  refunds: 720,
  pending: 1850,
};

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Calculate year-over-year change percentage
function calculateYoYChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

// Change indicator component
function ChangeIndicator({ change, suffix = '' }: { change: number; suffix?: string }) {
  const isPositive = change >= 0;
  return (
    <span className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
      {isPositive ? (
        <ArrowUpRight className="h-4 w-4 mr-0.5" />
      ) : (
        <ArrowDownRight className="h-4 w-4 mr-0.5" />
      )}
      {isPositive ? '+' : ''}{change}{suffix}
    </span>
  );
}

// Format date
function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Resource type icon
function ResourceIcon({ type }: { type: string }) {
  switch (type) {
    case 'tent':
      return <Tent className="h-4 w-4" />;
    case 'rv':
      return <Truck className="h-4 w-4" />;
    case 'cabin':
      return <Home className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

export default function ReportsPage() {
  const labels = useLabels();
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({
    start: '2025-01-01',
    end: '2025-01-07',
  });
  const [compareToLastYear, setCompareToLastYear] = useState(false);

  // Handle export
  const handleExport = (format: 'csv' | 'pdf') => {
    // Mock export - in real app would generate file
    const comparisonSuffix = compareToLastYear ? '-with-yoy-comparison' : '';
    const filename = `${selectedReport}-report-${dateRange.start}-to-${dateRange.end}${comparisonSuffix}.${format}`;
    const message = compareToLastYear
      ? `Exporting ${filename}...\n\nThis export includes year-over-year comparison data for both ${dateRange.start.slice(0, 4)} and ${parseInt(dateRange.start.slice(0, 4)) - 1}.`
      : `Exporting ${filename}...\n\nIn production, this would download the ${format.toUpperCase()} file.`;
    alert(message);
  };

  // Back to report selection
  const handleBack = () => {
    setSelectedReport(null);
  };

  // Report selection view
  if (!selectedReport) {
    return (
      <div className="p-6">
        {/* Header */}
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Reports</h1>
          <p className="mt-1 text-gray-600">
            Generate and export reports to analyze your business performance
          </p>
        </div>

        {/* Date Range Selector */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              min={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            />
          </div>
        </div>

        {/* Report Types */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            const reportWithLink = report as typeof report & { isLink?: boolean; href?: string };

            // Handle link-type reports
            if (reportWithLink.isLink && reportWithLink.href) {
              return (
                <Link
                  key={report.id}
                  href={reportWithLink.href}
                  className="group relative flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition-all hover:border-[#06251c] hover:shadow-md"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${report.color}15` }}
                  >
                    <Icon className="h-6 w-6" style={{ color: report.color }} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">{report.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{report.description}</p>
                  <div className="mt-4 flex items-center text-sm font-medium text-[#06251c] opacity-0 transition-opacity group-hover:opacity-100">
                    View Report
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </Link>
              );
            }

            return (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className="group relative flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition-all hover:border-[#06251c] hover:shadow-md"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${report.color}15` }}
                >
                  <Icon className="h-6 w-6" style={{ color: report.color }} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{report.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{report.description}</p>
                <div className="mt-4 flex items-center text-sm font-medium text-[#06251c] opacity-0 transition-opacity group-hover:opacity-100">
                  Generate Report
                  <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Overview</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BarChart3 className="h-4 w-4" />
                Current Occupancy
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">72%</span>
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  5.2%
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <DollarSign className="h-4 w-4" />
                This Month Revenue
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">$34,500</span>
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  12.3%
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                Total {labels.bookingLabel}s
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-gray-900">92</span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Users className="h-4 w-4" />
                Unique {labels.guestPlural}
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-gray-900">78</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Occupancy Report View
  if (selectedReport === 'occupancy') {
    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Occupancy Report
            </h1>
            <p className="mt-1 text-gray-600">
              {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Date Range Selector & Compare Toggle */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                min={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>
          </div>

          {/* Compare to Previous Year Toggle */}
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <GitCompare className="h-4 w-4 text-gray-500" />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compareToLastYear}
                onChange={(e) => setCompareToLastYear(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
              />
              <span className="text-sm font-medium text-gray-700">Compare to Previous Year</span>
            </label>
          </div>
        </div>

        {/* Year-over-Year Comparison Notice */}
        {compareToLastYear && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <GitCompare className="h-4 w-4" />
              <span>
                Comparing <strong>{dateRange.start.slice(0, 4)}</strong> to <strong>{parseInt(dateRange.start.slice(0, 4)) - 1}</strong>
                {' '}for the same date range
              </span>
            </div>
          </div>
        )}

        {/* Overall Occupancy */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-medium text-gray-500">Overall Occupancy</h3>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{mockOccupancyData.overall}%</span>
              {compareToLastYear ? (
                <ChangeIndicator
                  change={calculateYoYChange(mockOccupancyData.overall, mockPreviousYearOccupancyData.overall)}
                  suffix="% YoY"
                />
              ) : (
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  +{mockOccupancyData.change}%
                </span>
              )}
            </div>
            {compareToLastYear ? (
              <p className="mt-1 text-sm text-gray-500">
                Previous year: {mockPreviousYearOccupancyData.overall}%
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-500">vs. previous period</p>
            )}
          </div>

          {/* By Resource Type */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-4">Occupancy by Resource Type</h3>
            <div className="space-y-4">
              {mockOccupancyData.byResourceType.map((type, index) => {
                const prevType = mockPreviousYearOccupancyData.byResourceType[index];
                const yoyChange = prevType ? calculateYoYChange(type.occupancy, prevType.occupancy) : 0;

                return (
                  <div key={type.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <ResourceIcon type={type.id} />
                        <span className="text-sm font-medium text-gray-700">{type.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {type.occupancy}% ({type.total - type.available}/{type.total} booked)
                        </span>
                        {compareToLastYear && prevType && (
                          <ChangeIndicator change={yoyChange} suffix="%" />
                        )}
                      </div>
                    </div>
                    <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
                      {compareToLastYear && prevType && (
                        <div
                          className="absolute h-full rounded-full opacity-30"
                          style={{
                            width: `${prevType.occupancy}%`,
                            backgroundColor: type.color,
                          }}
                          title={`Previous year: ${prevType.occupancy}%`}
                        />
                      )}
                      <div
                        className="absolute h-full rounded-full transition-all"
                        style={{
                          width: `${type.occupancy}%`,
                          backgroundColor: type.color,
                        }}
                      />
                    </div>
                    {compareToLastYear && prevType && (
                      <div className="mt-1 text-xs text-gray-400">
                        Previous year: {prevType.occupancy}%
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-medium text-gray-900">Daily Breakdown</h3>
            {compareToLastYear && (
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded" />
                  <span className="text-gray-600">Current Year</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500/30 rounded" />
                  <span className="text-gray-600">Previous Year</span>
                </div>
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Occupancy {compareToLastYear && '(YoY)'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    {labels.bookingLabel}s {compareToLastYear && '(YoY)'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Revenue {compareToLastYear && '(YoY)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {mockOccupancyData.dailyData.map((day, index) => {
                  const prevDay = mockPreviousYearOccupancyData.dailyData[index];
                  const occupancyChange = prevDay ? calculateYoYChange(day.occupancy, prevDay.occupancy) : 0;
                  const bookingsChange = prevDay ? calculateYoYChange(day.bookings, prevDay.bookings) : 0;
                  const revenueChange = prevDay ? calculateYoYChange(day.revenue, prevDay.revenue) : 0;

                  return (
                    <tr key={day.date}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatDate(day.date)}
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            vs. {formatDate(prevDay.date)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="relative w-20 h-4 bg-gray-100 rounded-full overflow-hidden">
                            {compareToLastYear && prevDay && (
                              <div
                                className="absolute h-full bg-blue-500/30 rounded-full"
                                style={{ width: `${prevDay.occupancy}%` }}
                              />
                            )}
                            <div
                              className="absolute h-full bg-blue-500 rounded-full"
                              style={{ width: `${day.occupancy}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-700">{day.occupancy}%</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={occupancyChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {prevDay.occupancy}%
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{day.bookings}</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={bookingsChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {prevDay.bookings}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{formatCurrency(day.revenue)}</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={revenueChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {formatCurrency(prevDay.revenue)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Revenue Report View
  if (selectedReport === 'revenue') {
    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Revenue Report
            </h1>
            <p className="mt-1 text-gray-600">
              {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Date Range Selector & Compare Toggle */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                min={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>
          </div>

          {/* Compare to Previous Year Toggle */}
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <GitCompare className="h-4 w-4 text-gray-500" />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compareToLastYear}
                onChange={(e) => setCompareToLastYear(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
              />
              <span className="text-sm font-medium text-gray-700">Compare to Previous Year</span>
            </label>
          </div>
        </div>

        {/* Year-over-Year Comparison Notice */}
        {compareToLastYear && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <GitCompare className="h-4 w-4" />
              <span>
                Comparing <strong>{dateRange.start.slice(0, 4)}</strong> to <strong>{parseInt(dateRange.start.slice(0, 4)) - 1}</strong>
                {' '}for the same date range
              </span>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Total Revenue</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.total)}
              </span>
              {compareToLastYear ? (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.total, mockPreviousYearRevenueData.total)}
                  suffix="% YoY"
                />
              ) : (
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  +{mockRevenueData.change}%
                </span>
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                Previous year: {formatCurrency(mockPreviousYearRevenueData.total)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">From Stays</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.breakdown.stays)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.breakdown.stays, mockPreviousYearRevenueData.breakdown.stays)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.breakdown.stays)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">From Extras</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.breakdown.extras)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.breakdown.extras, mockPreviousYearRevenueData.breakdown.extras)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.breakdown.extras)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Pending Collection</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600">
                {formatCurrency(mockRevenueData.pending)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.pending, mockPreviousYearRevenueData.pending)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.pending)}
              </div>
            )}
          </div>
        </div>

        {/* Revenue by Resource Type & Payment Method */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* By Resource Type */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4">Revenue by Resource Type</h3>
            <div className="space-y-4">
              {mockRevenueData.byResourceType.map((type, index) => {
                const prevType = mockPreviousYearRevenueData.byResourceType[index];
                const revenueChange = prevType ? calculateYoYChange(type.revenue, prevType.revenue) : 0;
                const bookingsChange = prevType ? calculateYoYChange(type.bookings, prevType.bookings) : 0;

                return (
                  <div key={type.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                        <ResourceIcon type={type.id} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{type.name}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{type.bookings} bookings</span>
                          {compareToLastYear && prevType && (
                            <ChangeIndicator change={bookingsChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevType && (
                          <div className="text-xs text-gray-400">
                            PY: {prevType.bookings} bookings
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(type.revenue)}
                        </span>
                        {compareToLastYear && prevType && (
                          <ChangeIndicator change={revenueChange} suffix="%" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {Math.round((type.revenue / mockRevenueData.total) * 100)}% of total
                      </div>
                      {compareToLastYear && prevType && (
                        <div className="text-xs text-gray-400">
                          PY: {formatCurrency(prevType.revenue)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By Payment Method */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4">Revenue by Payment Method</h3>
            <div className="space-y-4">
              {mockRevenueData.byPaymentMethod.map((method) => (
                <div key={method.method}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{method.method}</span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(method.amount)} ({method.percent}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#06251c] rounded-full transition-all"
                      style={{ width: `${method.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Total Refunds</span>
                <span className="font-medium text-red-600">
                  -{formatCurrency(mockRevenueData.refunds)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown Table */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Detailed Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Category
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Accommodation Revenue
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.stays)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.stays / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Extras & Add-ons
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.extras)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.extras / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Fees & Taxes
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.fees)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.fees / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    Total Revenue
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.total)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    100%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

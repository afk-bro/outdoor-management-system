'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  MapPin,
  Clock,
  User,
  LogOut,
  Plus,
  ChevronRight,
  History,
  CalendarCheck,
  Shield,
  Download,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { getOrganizationBySlug, OrganizationConfig } from '@/lib/data/mock-organizations';
import { getGuestSession, clearGuestSession, getBookingsForGuest, GuestBooking } from '@/lib/data/guest-accounts-store';
import Link from 'next/link';

export default function GuestDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [config, setConfig] = useState<OrganizationConfig | null>(null);
  const [session, setSession] = useState<ReturnType<typeof getGuestSession>>(null);
  const [bookings, setBookings] = useState<GuestBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [deletionRequested, setDeletionRequested] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const org = getOrganizationBySlug(slug);
    if (org) {
      setConfig(org.config);
    }

    // Check if guest is logged in
    const guestSession = getGuestSession(slug);
    if (!guestSession) {
      router.replace(`/org/${slug}/guest/login`);
      return;
    }

    setSession(guestSession);

    // Get guest's bookings
    const guestBookings = getBookingsForGuest(guestSession.email, slug);
    setBookings(guestBookings);
    setIsLoading(false);
  }, [slug, router]);

  const handleLogout = () => {
    clearGuestSession(slug);
    router.push(`/org/${slug}`);
  };

  const handleDownloadData = () => {
    if (!session) return;
    setIsDownloading(true);

    // Create a JSON export of all guest data
    const guestData = {
      exportDate: new Date().toISOString(),
      organization: config?.name,
      personalInfo: {
        firstName: session.firstName,
        lastName: session.lastName,
        email: session.email,
      },
      bookings: bookings.map(b => ({
        confirmationNumber: b.confirmationNumber,
        resourceName: b.resourceName,
        resourceType: b.resourceType,
        checkInDate: b.checkInDate,
        checkOutDate: b.checkOutDate,
        status: b.status,
        totalAmount: b.totalAmount,
        createdAt: b.createdAt,
      })),
      dataExportInfo: {
        purpose: 'GDPR Data Portability Request',
        format: 'JSON',
        generatedBy: 'OMS Guest Portal',
      }
    };

    // Create and download the file
    const blob = new Blob([JSON.stringify(guestData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-data-${slug}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => setIsDownloading(false), 1000);
  };

  const handleRequestDeletion = () => {
    // In a real app, this would send a request to the backend
    setDeletionRequested(true);
    setShowDeletionModal(false);
    // Store in localStorage to persist the state
    if (session) {
      localStorage.setItem(`deletion-request-${slug}-${session.email}`, JSON.stringify({
        requestDate: new Date().toISOString(),
        status: 'pending',
      }));
    }
  };

  // Check if deletion was already requested
  useEffect(() => {
    if (session) {
      const stored = localStorage.getItem(`deletion-request-${slug}-${session.email}`);
      if (stored) {
        setDeletionRequested(true);
      }
    }
  }, [session, slug]);

  // Separate upcoming and past bookings
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingBookings = bookings.filter(b => {
    const checkIn = new Date(b.checkInDate);
    return checkIn >= today && b.status !== 'cancelled';
  }).sort((a, b) => new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime());

  const pastBookings = bookings.filter(b => {
    const checkIn = new Date(b.checkInDate);
    return checkIn < today || b.status === 'cancelled';
  }).sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime());

  if (isLoading || !config || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-700' },
      active: { bg: 'bg-blue-100', text: 'text-blue-700' },
      completed: { bg: 'bg-gray-100', text: 'text-gray-700' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
    };
    const style = styles[status] ?? styles.pending;
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style?.bg ?? 'bg-gray-100'} ${style?.text ?? 'text-gray-700'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      {/* Header */}
      <header
        className="shadow-sm"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-white/80">Welcome back,</p>
                <p className="font-semibold text-white">{session.firstName} {session.lastName}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              My Bookings
            </h1>
            <p className="mt-1 text-gray-600">
              View and manage your reservations at {config.name}
            </p>
          </div>
          <Link
            href={`/org/${slug}/book`}
            className="hidden sm:flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl"
            style={{ backgroundColor: config.primaryColor }}
          >
            <Plus className="h-4 w-4" />
            New Booking
          </Link>
        </div>

        {/* Upcoming Bookings */}
        <section className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <CalendarCheck className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Reservations</h2>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 font-medium text-gray-900">No upcoming bookings</p>
              <p className="mt-1 text-sm text-gray-600">
                Ready for your next adventure? Book a stay with us!
              </p>
              <Link
                href={`/org/${slug}/book`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: config.primaryColor }}
              >
                <Plus className="h-4 w-4" />
                Make a Reservation
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/org/${slug}/booking/${booking.confirmationNumber}`}
                  className="block rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{booking.resourceName}</h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{booking.resourceType}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>
                        <span className="font-medium">Check-in:</span> {formatDate(booking.checkInDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>
                        <span className="font-medium">Check-out:</span> {formatDate(booking.checkOutDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{booking.organizationName}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-sm text-gray-500">
                      Confirmation: <span className="font-mono font-medium">{booking.confirmationNumber}</span>
                    </span>
                    <span className="font-semibold" style={{ color: config.primaryColor }}>
                      ${booking.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Past Bookings */}
        {pastBookings.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Booking History</h2>
            </div>

            <div className="space-y-3">
              {pastBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/org/${slug}/booking/${booking.confirmationNumber}`}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 transition-all hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                      <Calendar className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{booking.resourceName}</p>
                      <p className="text-sm text-gray-500">
                        {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(booking.status)}
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Privacy & Data Section */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Privacy & Data</h2>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
            <p className="text-sm text-gray-600">
              Manage your personal data in accordance with GDPR and data protection regulations.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Download My Data Button */}
              <button
                onClick={handleDownloadData}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600"></div>
                    Preparing...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download My Data
                  </>
                )}
              </button>

              {/* Request Data Deletion Button */}
              {!deletionRequested ? (
                <button
                  onClick={() => setShowDeletionModal(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Request Data Deletion
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-sm text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  Deletion request pending
                </div>
              )}
            </div>

            {deletionRequested && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 mt-4">
                <div className="flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Your data deletion request is pending</p>
                    <p className="mt-1 text-amber-700">
                      Your request has been submitted and is being reviewed. You will be notified via email
                      once the deletion is processed. This typically takes 14 days.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Mobile New Booking Button */}
        <div className="fixed bottom-6 right-6 sm:hidden">
          <Link
            href={`/org/${slug}/book`}
            className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg"
            style={{ backgroundColor: config.primaryColor }}
          >
            <Plus className="h-6 w-6" />
          </Link>
        </div>
      </main>

      {/* Deletion Confirmation Modal */}
      {showDeletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Request Data Deletion</h3>
                  <p className="text-sm text-gray-500">This action cannot be undone</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  By requesting data deletion, you are asking us to permanently remove all your personal
                  data associated with your account, including:
                </p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>Your personal information (name, email, phone)</li>
                  <li>Booking history and reservation details</li>
                  <li>Payment information</li>
                  <li>Communication history</li>
                </ul>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> Some data may be retained for legal or accounting purposes
                    as required by law. The deletion process may take up to 14 days to complete.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowDeletionModal(false)}
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestDeletion}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
                >
                  Confirm Deletion Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

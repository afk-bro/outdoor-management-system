'use client';

// Guest Account Store - manages guest accounts and login state

export interface GuestAccount {
  id: string;
  email: string;
  passwordHash: string; // In demo mode, just store the plain password
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  organizationSlug: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface GuestBooking {
  id: string;
  confirmationNumber: string;
  resourceName: string;
  resourceType: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  createdAt: string;
  guestEmail: string;
  organizationSlug: string;
  organizationName: string;
}

const GUEST_ACCOUNTS_KEY = 'oms_guest_accounts';
const GUEST_BOOKINGS_KEY = 'oms_guest_bookings';
const GUEST_SESSION_KEY = 'oms_guest_session';

// Initialize with demo data
function getDefaultGuestAccounts(): GuestAccount[] {
  return [
    {
      id: 'guest-1',
      email: 'returning@example.com',
      passwordHash: 'password123', // Demo mode - plain password
      firstName: 'Returning',
      lastName: 'Guest',
      phone: '(555) 123-4567',
      address: '123 Main St, Anytown, USA',
      organizationSlug: 'demo-campground',
      createdAt: '2025-06-15T10:00:00Z',
      lastLoginAt: '2025-12-28T14:30:00Z',
    },
  ];
}

function getDefaultGuestBookings(): GuestBooking[] {
  return [
    {
      id: 'booking-guest-1',
      confirmationNumber: 'BK-2025-100001',
      resourceName: 'Site A1',
      resourceType: 'Tent Campsite',
      checkInDate: '2025-07-01',
      checkOutDate: '2025-07-04',
      totalAmount: 150,
      status: 'completed',
      createdAt: '2025-06-15T10:00:00Z',
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      organizationName: 'Pine Valley Campground',
    },
    {
      id: 'booking-guest-2',
      confirmationNumber: 'BK-2025-100002',
      resourceName: 'Cabin 1',
      resourceType: 'Rustic Cabin',
      checkInDate: '2025-09-15',
      checkOutDate: '2025-09-18',
      totalAmount: 450,
      status: 'completed',
      createdAt: '2025-08-20T09:00:00Z',
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      organizationName: 'Pine Valley Campground',
    },
  ];
}

// Get all guest accounts
export function getGuestAccounts(): GuestAccount[] {
  if (typeof window === 'undefined') return getDefaultGuestAccounts();

  const stored = localStorage.getItem(GUEST_ACCOUNTS_KEY);
  if (!stored) {
    const defaults = getDefaultGuestAccounts();
    localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultGuestAccounts();
  }
}

// Get guest bookings
export function getGuestBookings(): GuestBooking[] {
  if (typeof window === 'undefined') return getDefaultGuestBookings();

  const stored = localStorage.getItem(GUEST_BOOKINGS_KEY);
  if (!stored) {
    const defaults = getDefaultGuestBookings();
    localStorage.setItem(GUEST_BOOKINGS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultGuestBookings();
  }
}

// Get bookings for a specific guest
export function getBookingsForGuest(email: string, organizationSlug?: string): GuestBooking[] {
  const bookings = getGuestBookings();
  return bookings.filter(b =>
    b.guestEmail.toLowerCase() === email.toLowerCase() &&
    (!organizationSlug || b.organizationSlug === organizationSlug)
  );
}

// Create a new guest account
export function createGuestAccount(account: Omit<GuestAccount, 'id' | 'createdAt' | 'lastLoginAt'>): GuestAccount {
  const accounts = getGuestAccounts();

  // Check if email already exists for this org
  const existing = accounts.find(a =>
    a.email.toLowerCase() === account.email.toLowerCase() &&
    a.organizationSlug === account.organizationSlug
  );

  if (existing) {
    throw new Error('An account with this email already exists');
  }

  const newAccount: GuestAccount = {
    ...account,
    id: `guest-${Date.now()}`,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };

  accounts.push(newAccount);
  localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(accounts));

  return newAccount;
}

// Add a booking for a guest
export function addGuestBooking(booking: Omit<GuestBooking, 'id' | 'createdAt'>): GuestBooking {
  const bookings = getGuestBookings();

  const newBooking: GuestBooking = {
    ...booking,
    id: `booking-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  bookings.push(newBooking);
  localStorage.setItem(GUEST_BOOKINGS_KEY, JSON.stringify(bookings));

  return newBooking;
}

// Login guest
export function loginGuest(email: string, password: string, organizationSlug: string): GuestAccount | null {
  const accounts = getGuestAccounts();

  const account = accounts.find(a =>
    a.email.toLowerCase() === email.toLowerCase() &&
    a.organizationSlug === organizationSlug &&
    a.passwordHash === password // Demo mode - plain password comparison
  );

  if (account) {
    // Update last login
    account.lastLoginAt = new Date().toISOString();
    localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(accounts));

    // Set session
    setGuestSession(account, organizationSlug);

    return account;
  }

  return null;
}

// Get current guest session
export function getGuestSession(organizationSlug: string): GuestAccount | null {
  if (typeof window === 'undefined') return null;

  const stored = sessionStorage.getItem(`${GUEST_SESSION_KEY}_${organizationSlug}`);
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// Set guest session
export function setGuestSession(account: GuestAccount, organizationSlug: string): void {
  sessionStorage.setItem(`${GUEST_SESSION_KEY}_${organizationSlug}`, JSON.stringify(account));
}

// Clear guest session
export function clearGuestSession(organizationSlug: string): void {
  sessionStorage.removeItem(`${GUEST_SESSION_KEY}_${organizationSlug}`);
}

// Get guest account by email for pre-filling
export function getGuestByEmail(email: string, organizationSlug: string): GuestAccount | null {
  const accounts = getGuestAccounts();
  return accounts.find(a =>
    a.email.toLowerCase() === email.toLowerCase() &&
    a.organizationSlug === organizationSlug
  ) || null;
}

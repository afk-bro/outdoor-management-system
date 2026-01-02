/**
 * Invoice Store
 *
 * Manages invoices for bookings with full CRUD operations
 */

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';

  // Guest information
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;

  // Invoice details
  issueDate: Date;
  dueDate: Date;

  // Line items
  lineItems: InvoiceLineItem[];

  // Amounts
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  balance: number;

  // Booking details for reference
  resourceName: string;
  checkInDate: Date;
  checkOutDate: Date;

  // Notes
  notes?: string;

  // Tracking
  sentAt?: Date;
  viewedAt?: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceSettings {
  organizationId: string;
  invoicePrefix: string; // e.g., "INV-"
  nextNumber: number;
  defaultDueDays: number;
  showLogo: boolean;
  logoUrl?: string;
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  footerText: string;
  termsAndConditions: string;
  taxLabel: string;
  taxRate: number;
}

const INVOICES_STORAGE_KEY = 'oms_invoices';
const INVOICE_SETTINGS_KEY = 'oms_invoice_settings';

// Default invoice settings
const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  organizationId: 'demo-campground',
  invoicePrefix: 'INV-',
  nextNumber: 1001,
  defaultDueDays: 30,
  showLogo: true,
  logoUrl: '',
  companyName: 'Pine Valley Campground',
  companyAddress: '123 Forest Road, Pine Valley, CA 95946',
  companyEmail: 'billing@pinevalley.com',
  companyPhone: '(555) 123-4567',
  footerText: 'Thank you for choosing Pine Valley Campground!',
  termsAndConditions: 'Payment is due within the specified due date. Late payments may incur additional fees.',
  taxLabel: 'Tax',
  taxRate: 8.0,
};

// Default demo invoices
const DEFAULT_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-1001',
    organizationId: 'demo-campground',
    bookingId: 'b1',
    confirmationNumber: 'BK-2024-001',
    status: 'paid',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    guestPhone: '(555) 123-4567',
    guestAddress: '123 Main Street, Portland, OR 97201',
    issueDate: new Date(2025, 11, 15),
    dueDate: new Date(2025, 11, 25),
    lineItems: [
      { description: 'Tent Campsite A1 - 5 nights', quantity: 5, unitPrice: 75, total: 375 },
      { description: 'Firewood Bundle', quantity: 3, unitPrice: 8, total: 24 },
      { description: 'Late Checkout (2pm)', quantity: 1, unitPrice: 30, total: 30 },
    ],
    subtotal: 429,
    taxRate: 8.0,
    taxAmount: 34.32,
    total: 463.32,
    amountPaid: 463.32,
    balance: 0,
    resourceName: 'Site A1',
    checkInDate: new Date(2025, 11, 28),
    checkOutDate: new Date(2026, 0, 2),
    notes: 'Anniversary special - thank you for staying with us!',
    sentAt: new Date(2025, 11, 15, 10, 30),
    viewedAt: new Date(2025, 11, 15, 14, 22),
    paidAt: new Date(2025, 11, 20, 14, 15),
    createdAt: new Date(2025, 11, 15),
    updatedAt: new Date(2025, 11, 20),
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-1002',
    organizationId: 'demo-campground',
    bookingId: 'b3',
    confirmationNumber: 'BK-2024-003',
    status: 'sent',
    guestName: 'Mike Wilson',
    guestEmail: 'mike.w@email.com',
    guestPhone: '(555) 345-6789',
    guestAddress: '456 Oak Ave, Seattle, WA 98101',
    issueDate: new Date(2025, 11, 20),
    dueDate: new Date(2025, 11, 27),
    lineItems: [
      { description: 'RV Site 1 - 4 nights', quantity: 4, unitPrice: 55, total: 220 },
    ],
    subtotal: 220,
    taxRate: 8.0,
    taxAmount: 17.60,
    total: 237.60,
    amountPaid: 110,
    balance: 127.60,
    resourceName: 'RV Site 1',
    checkInDate: new Date(2026, 0, 1),
    checkOutDate: new Date(2026, 0, 5),
    sentAt: new Date(2025, 11, 20, 16, 45),
    createdAt: new Date(2025, 11, 20),
    updatedAt: new Date(2025, 11, 20),
  },
];

// Initialize invoices from localStorage or use defaults
function getStoredInvoices(): Invoice[] {
  if (typeof window === 'undefined') {
    return DEFAULT_INVOICES;
  }

  try {
    const stored = localStorage.getItem(INVOICES_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((invoice: Invoice) => ({
        ...invoice,
        issueDate: new Date(invoice.issueDate),
        dueDate: new Date(invoice.dueDate),
        checkInDate: new Date(invoice.checkInDate),
        checkOutDate: new Date(invoice.checkOutDate),
        sentAt: invoice.sentAt ? new Date(invoice.sentAt) : undefined,
        viewedAt: invoice.viewedAt ? new Date(invoice.viewedAt) : undefined,
        paidAt: invoice.paidAt ? new Date(invoice.paidAt) : undefined,
        createdAt: new Date(invoice.createdAt),
        updatedAt: new Date(invoice.updatedAt),
      }));
    }
  } catch {
    // Ignore errors
  }

  // Save defaults to localStorage
  saveInvoices(DEFAULT_INVOICES);
  return DEFAULT_INVOICES;
}

// Save invoices to localStorage
function saveInvoices(invoices: Invoice[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
  } catch {
    // Ignore errors
  }
}

// Get invoice settings from localStorage
export function getInvoiceSettings(organizationId: string): InvoiceSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_INVOICE_SETTINGS, organizationId };
  }

  try {
    const stored = localStorage.getItem(INVOICE_SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed[organizationId]) {
        return parsed[organizationId];
      }
    }
  } catch {
    // Ignore errors
  }

  return { ...DEFAULT_INVOICE_SETTINGS, organizationId };
}

// Save invoice settings to localStorage
export function saveInvoiceSettings(settings: InvoiceSettings): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(INVOICE_SETTINGS_KEY);
    const allSettings = stored ? JSON.parse(stored) : {};
    allSettings[settings.organizationId] = settings;
    localStorage.setItem(INVOICE_SETTINGS_KEY, JSON.stringify(allSettings));
  } catch {
    // Ignore errors
  }
}

// Get all invoices for an organization
export function getInvoices(organizationId: string): Invoice[] {
  const invoices = getStoredInvoices();
  return invoices.filter(inv => inv.organizationId === organizationId);
}

// Get a specific invoice by ID
export function getInvoiceById(id: string): Invoice | null {
  const invoices = getStoredInvoices();
  return invoices.find(inv => inv.id === id) || null;
}

// Get invoices for a specific booking
export function getInvoicesByBookingId(bookingId: string): Invoice[] {
  const invoices = getStoredInvoices();
  return invoices.filter(inv => inv.bookingId === bookingId);
}

// Generate next invoice number
export function generateInvoiceNumber(organizationId: string): string {
  const settings = getInvoiceSettings(organizationId);
  const invoiceNumber = `${settings.invoicePrefix}${settings.nextNumber}`;

  // Increment the next number
  saveInvoiceSettings({
    ...settings,
    nextNumber: settings.nextNumber + 1,
  });

  return invoiceNumber;
}

// Create a new invoice
export interface CreateInvoiceInput {
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;
  lineItems: InvoiceLineItem[];
  resourceName: string;
  checkInDate: Date;
  checkOutDate: Date;
  amountPaid?: number;
  notes?: string;
  dueDays?: number;
}

export function createInvoice(input: CreateInvoiceInput): Invoice {
  const invoices = getStoredInvoices();
  const settings = getInvoiceSettings(input.organizationId);

  // Calculate totals
  const subtotal = input.lineItems.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = Math.round(subtotal * (settings.taxRate / 100) * 100) / 100;
  const total = subtotal + taxAmount;
  const amountPaid = input.amountPaid || 0;
  const balance = total - amountPaid;

  // Calculate due date
  const issueDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + (input.dueDays || settings.defaultDueDays));

  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: generateInvoiceNumber(input.organizationId),
    organizationId: input.organizationId,
    bookingId: input.bookingId,
    confirmationNumber: input.confirmationNumber,
    status: 'draft',
    guestName: input.guestName,
    guestEmail: input.guestEmail,
    guestPhone: input.guestPhone,
    guestAddress: input.guestAddress,
    issueDate,
    dueDate,
    lineItems: input.lineItems,
    subtotal,
    taxRate: settings.taxRate,
    taxAmount,
    total,
    amountPaid,
    balance,
    resourceName: input.resourceName,
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    notes: input.notes,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  invoices.push(newInvoice);
  saveInvoices(invoices);

  return newInvoice;
}

// Update an invoice
export function updateInvoice(id: string, updates: Partial<Invoice>): Invoice | null {
  const invoices = getStoredInvoices();
  const index = invoices.findIndex(inv => inv.id === id);

  if (index === -1) return null;

  const existingInvoice = invoices[index];
  if (!existingInvoice) return null;

  // Recalculate totals if line items changed
  if (updates.lineItems) {
    const subtotal = updates.lineItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = updates.taxRate ?? existingInvoice.taxRate;
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const total = subtotal + taxAmount;
    const amountPaid = updates.amountPaid ?? existingInvoice.amountPaid;
    const balance = total - amountPaid;

    updates.subtotal = subtotal;
    updates.taxAmount = taxAmount;
    updates.total = total;
    updates.balance = balance;
  }

  const updatedInvoice: Invoice = {
    ...existingInvoice,
    ...updates,
    updatedAt: new Date(),
  };

  invoices[index] = updatedInvoice;

  saveInvoices(invoices);
  return updatedInvoice;
}

// Send an invoice (update status and sentAt)
export function sendInvoice(id: string): Invoice | null {
  return updateInvoice(id, {
    status: 'sent',
    sentAt: new Date(),
  });
}

// Mark invoice as viewed
export function markInvoiceViewed(id: string): Invoice | null {
  const invoice = getInvoiceById(id);
  if (!invoice || invoice.viewedAt) return invoice; // Don't update if already viewed

  return updateInvoice(id, {
    status: invoice.status === 'sent' ? 'viewed' : invoice.status,
    viewedAt: new Date(),
  });
}

// Record a payment on an invoice
export function recordInvoicePayment(id: string, paymentAmount: number): Invoice | null {
  const invoice = getInvoiceById(id);
  if (!invoice) return null;

  const newAmountPaid = invoice.amountPaid + paymentAmount;
  const newBalance = invoice.total - newAmountPaid;
  const isPaid = newBalance <= 0.01; // Account for floating point

  return updateInvoice(id, {
    amountPaid: newAmountPaid,
    balance: Math.max(0, newBalance),
    status: isPaid ? 'paid' : invoice.status,
    paidAt: isPaid ? new Date() : invoice.paidAt,
  });
}

// Cancel an invoice
export function cancelInvoice(id: string): Invoice | null {
  return updateInvoice(id, {
    status: 'cancelled',
  });
}

// Delete an invoice (only drafts can be deleted)
export function deleteInvoice(id: string): boolean {
  const invoices = getStoredInvoices();
  const index = invoices.findIndex(inv => inv.id === id);

  if (index === -1) return false;

  const invoice = invoices[index];
  if (!invoice) return false;

  // Only allow deleting draft invoices
  if (invoice.status !== 'draft') {
    return false;
  }

  invoices.splice(index, 1);
  saveInvoices(invoices);

  return true;
}

// Check for overdue invoices and update their status
export function updateOverdueInvoices(organizationId: string): number {
  const invoices = getStoredInvoices();
  const now = new Date();
  let updatedCount = 0;

  invoices.forEach((invoice, index) => {
    if (
      invoice.organizationId === organizationId &&
      invoice.status !== 'paid' &&
      invoice.status !== 'cancelled' &&
      invoice.status !== 'overdue' &&
      invoice.dueDate < now &&
      invoice.balance > 0
    ) {
      invoices[index] = {
        ...invoice,
        status: 'overdue',
        updatedAt: new Date(),
      };
      updatedCount++;
    }
  });

  if (updatedCount > 0) {
    saveInvoices(invoices);
  }

  return updatedCount;
}

// Format currency for display
export function formatInvoiceCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

// Format date for invoice display
export function formatInvoiceDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

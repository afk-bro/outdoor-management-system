/**
 * Email Services
 *
 * Export all email-related functionality
 */

export {
  sendConfirmationEmail,
  getSentEmails,
  clearSentEmails,
  sentEmails,
  type BookingEmailData,
  type EmailResult,
} from './confirmation-email';

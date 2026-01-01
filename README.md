# Outdoor Management System (OMS)

A configuration-driven platform for managing outdoor resource bookings across multiple domains: campgrounds, RV parks, marinas, trail systems, outfitters, and park facilities.

## Overview

OMS provides:
- **Calendar-first admin interface** for managing bookings and resources
- **Self-service booking wizard** for guests
- **Multi-tenancy support** with isolated data per organization
- **Domain-neutral language** that adapts via UI labels to any outdoor operation

## Technology Stack

### Frontend
- Next.js 16 with App Router and React Server Components
- React 19 with TypeScript strict mode
- Tailwind CSS 4 + PostCSS
- Zod validation + controlled inputs
- date-fns for date manipulation
- lucide-react for icons
- Stripe Elements for payments

### Backend
- Node.js via Next.js API routes
- PostgreSQL via Supabase with Row-Level Security (RLS)
- Supabase Auth with @supabase/ssr
- Supabase Storage for images/documents
- Stripe API + webhooks for payments
- Resend API for transactional emails
- Upstash Redis for rate limiting

## Quick Start

### Prerequisites

- Node.js 20+ LTS
- pnpm (will be installed if not present)
- Supabase project (hosted or local via Docker)
- Stripe account with test API keys
- Resend account for email
- Upstash Redis for rate limiting

### Setup

1. **Clone and install dependencies:**
   ```bash
   ./init.sh --install-only
   ```

2. **Configure environment variables:**
   Edit `.env.local` with your API keys:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   STRIPE_SECRET_KEY=
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
   STRIPE_WEBHOOK_SECRET=
   RESEND_API_KEY=
   UPSTASH_REDIS_REST_URL=
   UPSTASH_REDIS_REST_TOKEN=
   ```

3. **Start development server:**
   ```bash
   ./init.sh
   ```

4. **Access the application:**
   - Admin Dashboard: http://localhost:3000/admin
   - Public Booking: http://localhost:3000/org/{slug}/book

## Project Structure

```
oms/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (public)/          # Public-facing routes
│   │   │   └── org/[slug]/    # Organization-specific public pages
│   │   ├── (admin)/           # Admin dashboard routes
│   │   └── api/               # API routes
│   ├── components/            # React components
│   │   ├── ui/               # Base UI components
│   │   ├── calendar/         # Calendar-specific components
│   │   ├── booking/          # Booking-related components
│   │   └── admin/            # Admin dashboard components
│   ├── lib/                  # Utilities and services
│   │   ├── engines/          # Core business logic
│   │   │   ├── availability/ # Availability engine
│   │   │   ├── pricing/      # Pricing engine
│   │   │   ├── booking/      # Booking engine
│   │   │   └── block/        # Block engine
│   │   ├── supabase/         # Supabase client and helpers
│   │   ├── stripe/           # Stripe integration
│   │   └── email/            # Email templates and sending
│   └── types/                # TypeScript type definitions
├── supabase/
│   └── migrations/           # Database migrations
├── public/                   # Static assets
├── tests/                    # Test files
├── feature_list.json         # Feature test specifications
├── init.sh                   # Development setup script
└── README.md
```

## Core Features

### Availability Engine
Determines resource availability for date ranges considering bookings, blocks, and rules.

### Pricing Engine
Calculates booking cost based on resource, duration, guests, extras, and pricing rules.

### Booking Engine
Orchestrates booking lifecycle from creation through completion with status management.

### Block Engine
Manages time-based holds on resources (maintenance, closures, private holds).

### Calendar UI
Time x resource grid visualization for admin booking management with drag-drop support.

### Booking Wizard
Multi-step guest booking flow with dynamic form fields and Stripe payment.

## Development

### Commands

```bash
# Start development server
pnpm dev

# Run linting
pnpm lint

# Run type checking
pnpm type-check

# Run tests
pnpm test

# Build for production
pnpm build
```

### Testing

Tests are defined in `feature_list.json` with detailed step-by-step instructions. Each feature has:
- Category: `functional` or `style`
- Description: What the test verifies
- Steps: Detailed test procedure
- Status: `passes: true/false`

## Multi-Tenancy

- **Data Isolation:** Row-Level Security (RLS) per organization_id on all tables
- **URL Resolution:** `/org/{slug}` or `{slug}.domain.com`
- **User Mapping:** `user_organizations` table with roles (owner, admin, member)

## Contributing

1. Never remove or edit features in `feature_list.json`
2. Features can only be marked as passing (`"passes": true`)
3. Commit all work with descriptive messages
4. Follow TypeScript strict mode conventions

## License

Private - All rights reserved

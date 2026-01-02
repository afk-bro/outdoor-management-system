'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mountain, Mail, Lock, ArrowRight, AlertCircle, Loader2, Building2, ChevronDown, Shield } from 'lucide-react';

// Session timeout in milliseconds (30 minutes) - must match admin layout
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

// Available organizations for multi-tenancy demo
const DEMO_ORGANIZATIONS = [
  {
    id: 'demo-campground',
    name: 'Pine Valley Campground',
    slug: 'demo-campground',
  },
  {
    id: 'demo-marina',
    name: 'Sunset Marina',
    slug: 'demo-marina',
  },
];

// Available roles for demo - following spec: owner > admin > member
const DEMO_ROLES = [
  {
    id: 'owner',
    name: 'Owner',
    description: 'Full access to all features including user management and settings',
  },
  {
    id: 'admin',
    name: 'Admin',
    description: 'Access to settings and resources, but cannot manage users or delete resource types',
  },
  {
    id: 'member',
    name: 'Member',
    description: 'View calendar and bookings, create bookings, but limited settings access',
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Support both returnUrl (from session timeout) and redirectTo (legacy)
  const returnUrl = searchParams.get('returnUrl') || searchParams.get('redirectTo') || '/admin';
  const wasTimedOut = searchParams.has('returnUrl');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedOrg, setSelectedOrg] = useState(DEMO_ORGANIZATIONS[0]!);
  const [selectedRole, setSelectedRole] = useState(DEMO_ROLES[0]!);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // For demo purposes, accept any email/password combination
      // In production, this would authenticate with Supabase
      if (!email || !password) {
        setError('Please enter both email and password');
        setIsLoading(false);
        return;
      }

      // Simulate a small delay for authentication
      await new Promise(resolve => setTimeout(resolve, 500));

      const now = Date.now();

      // Store demo session in localStorage for client-side state
      // Include expiresAt for session timeout tracking
      const demoSession = {
        id: 'demo-user-1',
        email: email,
        name: email.split('@')[0],
        role: selectedRole.id,
        organizationId: selectedOrg.id,
        organizationSlug: selectedOrg.slug,
        organizationName: selectedOrg.name,
        expiresAt: now + SESSION_TIMEOUT_MS,
        lastActivity: now,
      };

      localStorage.setItem('oms-demo-session', JSON.stringify(demoSession));

      // Redirect to return URL (from session timeout) or admin
      router.push(returnUrl);
      router.refresh();
    } catch {
      setError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full" style={{ maxWidth: '28rem' }}>
      <div className="rounded-2xl bg-white p-8 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Session Timeout Message */}
          {wasTimedOut && !error && (
            <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>Your session expired due to inactivity. Please sign in again.</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Demo Notice */}
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <strong>Demo Mode:</strong> Enter any email and password to sign in.
          </div>

          {/* Organization Selector */}
          <div>
            <label htmlFor="organization" className="block text-sm font-medium text-gray-700">
              Organization
            </label>
            <div className="relative mt-1">
              <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <select
                id="organization"
                name="organization"
                value={selectedOrg.id}
                onChange={(e) => {
                  const org = DEMO_ORGANIZATIONS.find(o => o.id === e.target.value);
                  if (org) setSelectedOrg(org);
                }}
                className="block w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-10 text-gray-900 focus:border-[#06251c] focus:outline-none focus:ring-2 focus:ring-[#06251c]/20"
              >
                {DEMO_ORGANIZATIONS.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <p className="mt-1 text-xs text-gray-500">Select organization for multi-tenancy demo</p>
          </div>

          {/* Role Selector */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">
              User Role
            </label>
            <div className="relative mt-1">
              <Shield className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <select
                id="role"
                name="role"
                value={selectedRole.id}
                onChange={(e) => {
                  const role = DEMO_ROLES.find(r => r.id === e.target.value);
                  if (role) setSelectedRole(role);
                }}
                className="block w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-10 text-gray-900 focus:border-[#06251c] focus:outline-none focus:ring-2 focus:ring-[#06251c]/20"
              >
                {DEMO_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <p className="mt-1 text-xs text-gray-500">{selectedRole.description}</p>
          </div>

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="block w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-2 focus:ring-[#06251c]/20"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-sm text-[#06251c] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="block w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-2 focus:ring-[#06251c]/20"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-3 font-medium text-white transition-colors hover:bg-[#0a3d2e] focus:outline-none focus:ring-2 focus:ring-[#06251c]/50 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            Outdoor Management System &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}

function LoginFormFallback() {
  return (
    <div className="w-full" style={{ maxWidth: '28rem' }}>
      <div className="rounded-2xl bg-white p-8 shadow-2xl">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-[#06251c]" />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#06251c] to-[#0a3d2e] px-4">
      {/* Logo and Title */}
      <div className="mb-8 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <Mountain className="h-9 w-9 text-[#c8a75a]" />
          </div>
        </div>
        <h1 className="font-serif text-3xl font-bold text-white">Welcome Back</h1>
        <p className="mt-2 text-gray-300">Sign in to manage your reservations</p>
      </div>

      {/* Login Form wrapped in Suspense for useSearchParams */}
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

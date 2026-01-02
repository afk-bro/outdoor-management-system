/**
 * Hook to get the current organization from the session
 * This is used for multi-tenancy data isolation
 */
'use client';

import { useState, useEffect } from 'react';

export interface CurrentOrganization {
  id: string;
  slug: string;
  name: string;
}

interface SessionData {
  organizationId: string;
  organizationSlug?: string;
  organizationName: string;
}

const DEFAULT_ORG: CurrentOrganization = {
  id: 'demo-campground',
  slug: 'demo-campground',
  name: 'Pine Valley Campground',
};

export function useCurrentOrganization(): CurrentOrganization {
  const [org, setOrg] = useState<CurrentOrganization>(DEFAULT_ORG);

  useEffect(() => {
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session: SessionData = JSON.parse(sessionStr);
        setOrg({
          id: session.organizationId,
          slug: session.organizationSlug || session.organizationId,
          name: session.organizationName,
        });
      } catch (e) {
        console.error('Error parsing session:', e);
      }
    }
  }, []);

  return org;
}

/**
 * Get organization ID from session (non-hook version for use in non-component code)
 * Returns the organization ID or default if not found
 */
export function getCurrentOrganizationId(): string {
  if (typeof window === 'undefined') {
    return DEFAULT_ORG.id;
  }

  const sessionStr = localStorage.getItem('oms-demo-session');
  if (sessionStr) {
    try {
      const session: SessionData = JSON.parse(sessionStr);
      return session.organizationId;
    } catch {
      return DEFAULT_ORG.id;
    }
  }
  return DEFAULT_ORG.id;
}

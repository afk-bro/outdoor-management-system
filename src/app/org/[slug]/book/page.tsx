import { notFound } from 'next/navigation';
import { getOrganizationBySlug } from '@/lib/data/mock-organizations';
import { BookingWizard } from '@/components/booking/BookingWizard';
import CookieConsent from '@/components/privacy/CookieConsent';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const org = getOrganizationBySlug(slug);

  if (!org) {
    return {
      title: 'Organization Not Found',
    };
  }

  return {
    title: `Book a ${org.config.labels.resourceSingular} | ${org.config.name}`,
    description: `Book your ${org.config.labels.resourceSingular.toLowerCase()} at ${org.config.name}`,
  };
}

export default async function BookingWizardPage({ params }: Props) {
  const { slug } = await params;
  const org = getOrganizationBySlug(slug);

  if (!org) {
    notFound();
  }

  return (
    <>
      <BookingWizard config={org.config} slug={slug} />
      <CookieConsent
        message="We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies."
      />
    </>
  );
}

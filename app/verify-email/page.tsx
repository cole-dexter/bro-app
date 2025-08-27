import VerifyEmailForm from './verify-email-form';

// Force dynamic rendering to prevent static generation
export const dynamic = 'force-dynamic';

export default function VerifyEmail() {
  return <VerifyEmailForm />;
}

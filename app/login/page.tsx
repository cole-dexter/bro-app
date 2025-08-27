import { auth } from 'app/auth';
import { redirect } from 'next/navigation';
import LoginForm from './login-form';

// Force dynamic rendering to prevent static generation
export const dynamic = 'force-dynamic';

export default async function Login() {
  // Server-side authentication check
  const session = await auth();
  
  // Redirect if already authenticated (server-side)
  if (session) {
    redirect('/protected');
  }

  return <LoginForm />;
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import {
  createUser,
  getUserByEmail,
  getUserByUsername,
  createVerificationCode,
  reserveVerificationSend,
} from 'app/db';
import { sendVerificationEmail, generateVerificationCode, isSingleMailbox } from 'app/email';
import RegisterForm from './register-form';
import BrandLogo from '../components/brand-logo';
import GlassSurface from '../components/glass-surface';
import ThemeToggle from '../components/theme-toggle';

export const metadata = {
  title: 'Sign up',
};

export default function Register() {
  async function register(
    _prevState: { error?: string } | null | undefined,
    formData: FormData
  ): Promise<{ error?: string } | null | undefined> {
    'use server';
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const username = String(formData.get('username') || '').trim();
    const password = String(formData.get('password') || '');

    if (!email || !username || !password) {
      return { error: 'All fields are required.' };
    }

    if (!isSingleMailbox(email)) {
      return { error: 'Enter a valid email address.' };
    }

    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters.' };
    }

    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(username)) {
      return {
        error: 'Username can only contain letters, numbers, underscores, and hyphens.',
      };
    }

    if (username.length < 3 || username.length > 32) {
      return { error: 'Username must be between 3 and 32 characters.' };
    }

    const existingUserByEmail = await getUserByEmail(email);
    if (existingUserByEmail.length > 0) {
      return { error: 'An account with this email already exists.' };
    }

    const existingUserByUsername = await getUserByUsername(username);
    if (existingUserByUsername.length > 0) {
      return { error: 'That username is already taken.' };
    }

    await createUser(email, username, password);

    try {
      const client = (await headers()).get('CF-Connecting-IP');
      if (await reserveVerificationSend(email, client)) {
        const code = generateVerificationCode();
        await createVerificationCode(email, code);
        await sendVerificationEmail(email, code);
      }
    } catch {
      console.error('Failed to send verification email');
    }

    redirect(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  return (
    <div className="app-shell items-center justify-center px-4 py-10 sm:px-6 sm:py-12">
      <div className="absolute right-4 top-4 z-30">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md fade-up">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <BrandLogo className="mx-auto mb-3 h-10 w-auto" width={116} height={38} priority />
          </Link>
          <h1 className="text-2xl font-bold text-[var(--ink)]">Create your account</h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            Pick a username and start saying Bro.
          </p>
        </div>

        <GlassSurface variant="panel" contentClassName="p-6 sm:p-8">
          <RegisterForm registerAction={register} />

          <div className="mt-6 text-center text-sm text-[var(--ink-soft)]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
            >
              Sign in
            </Link>
          </div>
        </GlassSurface>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from 'next/link';
import Image from 'next/image';
import { Form } from 'app/form';
import { redirect } from 'next/navigation';
import { createUser, getUserByEmail, getUserByUsername, createVerificationCode } from 'app/db';
import { SubmitButton } from 'app/submit-button';
import { sendVerificationEmail, generateVerificationCode } from 'app/email';

export default function Register() {
  async function register(formData: FormData) {
    'use server';
    let email = formData.get('email') as string;
    let username = formData.get('username') as string;
    let password = formData.get('password') as string;

    let existingUserByEmail = await getUserByEmail(email);
    if (existingUserByEmail.length > 0) {
      return 'Email already exists';
    }

    let existingUserByUsername = await getUserByUsername(username);
    if (existingUserByUsername.length > 0) {
      return 'Username already exists';
    }

    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(username)) {
      return 'Username can only contain letters, numbers, underscores, and hyphens';
    }

    if (username.length < 3 || username.length > 32) {
      return 'Username must be between 3 and 32 characters';
    }

    await createUser(email, username, password);

    try {
      const code = generateVerificationCode();
      await createVerificationCode(email, code);
      await sendVerificationEmail(email, code);
    } catch (error) {
      console.error('Failed to send verification email:', error);
    }

    redirect(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  return (
    <div className="app-shell flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md fade-up">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro"
              width={120}
              height={40}
              className="mx-auto mb-3 h-11 w-auto"
              priority
            />
          </Link>
          <p className="text-[var(--ink-soft)]">Create an account. Start saying Bro.</p>
        </div>

        <div className="surface rounded-[1.5rem] p-7 sm:p-8">
          <Form action={register} includeUsername={true}>
            <SubmitButton>Create account</SubmitButton>
          </Form>

          <div className="mt-6 text-center text-sm text-[var(--ink-soft)]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[var(--accent-strong)]">
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

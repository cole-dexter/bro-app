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
    
    // Check if email already exists
    let existingUserByEmail = await getUserByEmail(email);
    if (existingUserByEmail.length > 0) {
      return 'Email already exists';
    }
    
    // Check if username already exists
    let existingUserByUsername = await getUserByUsername(username);
    if (existingUserByUsername.length > 0) {
      return 'Username already exists';
    }
    
    // Validate username format
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(username)) {
      return 'Username can only contain letters, numbers, underscores, and hyphens';
    }
    
    if (username.length < 3 || username.length > 32) {
      return 'Username must be between 3 and 32 characters';
    }
    
    await createUser(email, username, password);
    
    // Generate and send verification email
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro Logo"
              width={120}
              height={40}
              className="h-12 w-auto mx-auto mb-2"
              priority
            />
          </Link>
          <p className="text-gray-600">Join the simplest social media platform.</p>
        </div>

        {/* Registration Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <Form action={register} includeUsername={true}>
            <SubmitButton>Create Account</SubmitButton>
          </Form>

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              {'Already have an account? '}
              <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link 
            href="/" 
            className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from 'next/link';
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
    <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
      <div className="z-10 w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 shadow-xl">
        <div className="flex flex-col items-center justify-center space-y-3 border-b border-gray-200 bg-white px-4 py-6 pt-8 text-center sm:px-16">
          <h3 className="text-xl font-semibold">Sign Up</h3>
          <p className="text-sm text-gray-500">
            Create an account with your username, email and password
          </p>
        </div>
        <Form action={register} includeUsername={true}>
          <SubmitButton>Sign Up</SubmitButton>
          <p className="text-center text-sm text-gray-600">
            {'Already have an account? '}
            <Link href="/login" className="font-semibold text-gray-800">
              Sign in
            </Link>
            {' instead.'}
          </p>
        </Form>
      </div>
    </div>
  );
}

import { NextRequest, NextResponse } from 'next/server';
import { createVerificationCode } from 'app/db';
import { sendVerificationEmail, generateVerificationCode } from 'app/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Generate verification code
    const code = generateVerificationCode();

    // Save verification code to database
    await createVerificationCode(email, code);

    // Send verification email
    const emailResult = await sendVerificationEmail(email, code);

    if (!emailResult.success) {
      return NextResponse.json(
        { error: 'Failed to send verification email' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Verification email sent successfully' 
    });

  } catch (error) {
    console.error('Error sending verification email:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

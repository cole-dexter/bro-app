import { NextRequest, NextResponse } from 'next/server';
import { getVerificationCode, markVerificationCodeAsUsed, updateUserVerification } from 'app/db';

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json<{ email: string; code: string }>();

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and verification code are required' },
        { status: 400 }
      );
    }

    // Get verification code from database
    const verificationCodes = await getVerificationCode(email, code);

    if (verificationCodes.length === 0) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    const verificationCode = verificationCodes[0];

    // Check if code has expired
    if (new Date() > new Date(verificationCode.expiresAt!)) {
      return NextResponse.json(
        { error: 'Verification code has expired' },
        { status: 400 }
      );
    }

    // Mark verification code as used
    await markVerificationCodeAsUsed(email, code);

    // Update user verification status
    await updateUserVerification(email, true);

    return NextResponse.json({ 
      success: true, 
      message: 'Email verified successfully' 
    });

  } catch (error) {
    console.error('Error verifying email:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { createVerificationCode } from 'app/db';
import { sendVerificationEmail, generateVerificationCode } from 'app/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json<{ email: string }>();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const code = generateVerificationCode();

    try {
      await createVerificationCode(email, code);
    } catch (dbError) {
      console.error('Database error saving verification code:', dbError);
      return NextResponse.json(
        { error: 'Failed to save verification code' },
        { status: 500 }
      );
    }

    const emailResult = await sendVerificationEmail(email, code);

    if (!emailResult.success) {
      console.error('Email sending failed:', emailResult.error);
      return NextResponse.json(
        { error: 'Failed to send verification email' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification email sent successfully',
      messageId: emailResult.messageId,
    });
  } catch (error) {
    console.error('Unexpected error in send verification API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

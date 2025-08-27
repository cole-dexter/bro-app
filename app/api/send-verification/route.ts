import { NextRequest, NextResponse } from 'next/server';
import { createVerificationCode } from 'app/db';
import { sendVerificationEmail, generateVerificationCode } from 'app/email';

export async function POST(request: NextRequest) {
  try {
    console.log('Send verification API called');
    
    const { email } = await request.json();

    if (!email) {
      console.log('No email provided in request');
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    console.log('Processing verification for email:', email);

    // Generate verification code
    const code = generateVerificationCode();
    console.log('Generated verification code:', code);

    // Save verification code to database
    try {
      await createVerificationCode(email, code);
      console.log('Verification code saved to database');
    } catch (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.json(
        { error: 'Failed to save verification code' },
        { status: 500 }
      );
    }

    // Send verification email
    console.log('Attempting to send verification email...');
    const emailResult = await sendVerificationEmail(email, code);

    if (!emailResult.success) {
      console.error('Email sending failed:', emailResult.error);
      return NextResponse.json(
        { 
          error: 'Failed to send verification email',
          details: emailResult.error 
        },
        { status: 500 }
      );
    }

    console.log('Verification email sent successfully');
    return NextResponse.json({ 
      success: true, 
      message: 'Verification email sent successfully',
      messageId: emailResult.messageId
    });

  } catch (error) {
    console.error('Unexpected error in send verification API:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

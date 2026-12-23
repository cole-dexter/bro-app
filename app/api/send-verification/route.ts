import { NextRequest, NextResponse } from 'next/server';
import { createVerificationCode, reserveVerificationSend } from 'app/db';
import { sendVerificationEmail, generateVerificationCode, isSingleMailbox } from 'app/email';

const genericResult = {
  success: true,
  message: 'If your account is awaiting verification, a code may be sent. Please check your inbox.',
};

export async function POST(request: NextRequest) {
  let email: string;
  try {
    const body = await request.json<{ email?: unknown }>();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  } catch {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }

  if (!isSingleMailbox(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }

  try {
    if (await reserveVerificationSend(email, request.headers.get('CF-Connecting-IP'))) {
      const code = generateVerificationCode();
      await createVerificationCode(email, code);
      await sendVerificationEmail(email, code);
    }
  } catch {
    // Do not expose whether the account exists or whether email delivery failed.
    console.error('Verification resend failed');
  }

  return NextResponse.json(genericResult);
}

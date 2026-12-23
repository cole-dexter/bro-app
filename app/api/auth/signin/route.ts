import { NextRequest, NextResponse } from 'next/server';
import { compare } from 'bcrypt-ts';
import { getUser } from 'app/db';
import { setSessionCookie } from 'app/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json<{ email: string; password: string }>();

    const identifier = String(email).trim();
    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Email or username and password are required' },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Direct database authentication (server-side)
    const users = await getUser(identifier);
    if (users.length === 0) {
      return NextResponse.json(
        { error: 'Invalid email/username or password' },
        { status: 401 }
      );
    }

    const user = users[0];

    // Check if email is verified
    if (!user.emailVerified) {
      return NextResponse.json(
        { error: 'Please verify your email before signing in' },
        { status: 401 }
      );
    }

    // Verify password
    const passwordsMatch = await compare(password, user.password!);
    if (!passwordsMatch) {
      return NextResponse.json(
        { error: 'Invalid email/username or password' },
        { status: 401 }
      );
    }

    // Issue cryptographically signed, httpOnly session cookie and clear legacy cookies
    await setSessionCookie(user.id);

    return NextResponse.json({ 
      success: true,
      message: 'Authentication successful',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        emailVerified: user.emailVerified
      }
    });

  } catch (error) {
    console.error('Authentication error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

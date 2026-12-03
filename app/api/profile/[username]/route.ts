import { NextRequest, NextResponse } from 'next/server';
import { getUserByUsername } from 'app/db';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> | { username: string } }
) {
  try {
    const { username } = await context.params;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const users = await getUserByUsername(username);

    if (!users || users.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const user = users[0];

    // Return public profile information (exclude sensitive data)
    const publicProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      emailVerified: user.emailVerified,
      bio: user.bio,
      displayName: user.displayName,
      profileImageUrl: user.profileImageUrl ? `/api/avatar/${user.id}` : null
    };

    return NextResponse.json({
      profile: publicProfile
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

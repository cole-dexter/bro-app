import { NextRequest, NextResponse } from 'next/server';
import { getUserByUsername } from 'app/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const { username } = params;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const user = await getUserByUsername(username);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Return public profile information (exclude sensitive data)
    const publicProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      emailVerified: user.emailVerified,
      bio: user.bio,
      displayName: user.displayName,
      profileImageUrl: user.profileImageUrl,
      createdAt: user.createdAt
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

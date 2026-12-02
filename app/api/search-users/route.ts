import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, getUserByUsername } from 'app/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    if (query.length < 2) {
      return NextResponse.json(
        { error: 'Search query must be at least 2 characters long' },
        { status: 400 }
      );
    }

    const [emailResults, usernameResults] = await Promise.all([
      getUserByEmail(query),
      getUserByUsername(query),
    ]);

    const allUsers = [...usernameResults, ...emailResults];
    const uniqueUsers = allUsers.filter(
      (user, index, self) => index === self.findIndex((u) => u.id === user.id)
    );

    const verifiedUsers = uniqueUsers.filter((user) => user.emailVerified);

    const safeUsers = verifiedUsers.map((user) => ({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      profileImageUrl: user.profileImageUrl,
      email: user.email,
      emailVerified: user.emailVerified,
    }));

    return NextResponse.json({
      users: safeUsers,
      total: safeUsers.length,
    });
  } catch (error) {
    console.error('Search users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

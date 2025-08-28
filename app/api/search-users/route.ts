import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, getUserByUsername } from 'app/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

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

    console.log('Search query:', query);

    // Search by both username and email
    const [usernameResults, emailResults] = await Promise.all([
      getUserByEmail(query),
      getUserByUsername(query)
    ]);

    console.log('Username results:', usernameResults);
    console.log('Email results:', emailResults);

    // Combine and deduplicate results
    const allUsers = [...usernameResults, ...emailResults];
    const uniqueUsers = allUsers.filter((user, index, self) => 
      index === self.findIndex(u => u.id === user.id)
    );

    console.log('Unique users after deduplication:', uniqueUsers);

    // Filter to only show verified users
    const verifiedUsers = uniqueUsers.filter(user => user.emailVerified);

    console.log('Verified users:', verifiedUsers);

    // Return user data without sensitive information
    const safeUsers = verifiedUsers.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      emailVerified: user.emailVerified
    }));

    console.log('Safe users to return:', safeUsers);

    return NextResponse.json({
      users: safeUsers,
      total: safeUsers.length
    });

  } catch (error) {
    console.error('Search users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

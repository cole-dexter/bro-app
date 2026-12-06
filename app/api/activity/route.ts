import { NextResponse } from 'next/server';
import { getVerifiedSession } from 'app/auth';
import { getAllActivity } from 'app/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const userInfo = await getVerifiedSession();
    if (!userInfo) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const activity = await getAllActivity(userInfo.id);

    return NextResponse.json({
      activity,
      total: activity.length,
    });
  } catch (error) {
    console.error('Get activity error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

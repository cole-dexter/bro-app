import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAllActivity } from 'app/db';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const userInfoCookie = cookieStore.get('user-info');
    
    if (!userInfoCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let userInfo;
    try {
      userInfo = JSON.parse(userInfoCookie.value);
    } catch {
      return NextResponse.json(
        { error: 'Invalid user session' },
        { status: 401 }
      );
    }

    console.log('Getting activity for user:', userInfo);

    // Get all activity from the database
    const activity = await getAllActivity(userInfo.id);
    console.log('Found activity items:', activity.length);

    return NextResponse.json({
      activity,
      total: activity.length
    });

  } catch (error) {
    console.error('Get activity error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

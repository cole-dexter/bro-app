import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateUserProfile } from 'app/db';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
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

    const { imageUrl } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(imageUrl);
    } catch {
      return NextResponse.json(
        { error: 'Invalid image URL format' },
        { status: 400 }
      );
    }

    // Update user profile with new image URL
    const result = await updateUserProfile(userInfo.id, { profileImageUrl: imageUrl });
    console.log('Profile image updated:', result);

    return NextResponse.json({
      success: true,
      message: 'Profile image updated successfully',
      profileImageUrl: imageUrl
    });

  } catch (error) {
    console.error('Upload profile image error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

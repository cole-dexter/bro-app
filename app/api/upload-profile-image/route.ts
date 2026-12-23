import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedSession } from 'app/auth';
import { updateUserProfile } from 'app/db';

export async function POST(request: NextRequest) {
  try {
    const userInfo = await getVerifiedSession();
    if (!userInfo) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { imageUrl } = await request.json<{ imageUrl: string }>();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format & safe protocol
    try {
      const parsed = new URL(imageUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return NextResponse.json(
          { error: 'Image URL must use http or https' },
          { status: 400 }
        );
      }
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

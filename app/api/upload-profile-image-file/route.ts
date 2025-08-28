import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateUserProfile } from 'app/db';

export async function POST(request: NextRequest) {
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

    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a JPG, PNG, GIF, or WebP image.' },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB to ensure it fits in VARCHAR(10000))
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Please upload an image smaller than 5MB to ensure proper storage.' },
        { status: 400 }
      );
    }

    // Convert file to base64 for storage
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64}`;

    // Check if the resulting data URL will fit in our VARCHAR(10000) column
    if (dataUrl.length > 10000) {
      return NextResponse.json(
        { error: 'Image file is too large even after processing. Please try a smaller image file.' },
        { status: 400 }
      );
    }

    // Update user profile with new image data URL
    const result = await updateUserProfile(userInfo.id, { profileImageUrl: dataUrl });
    console.log('Profile image updated:', result);

    return NextResponse.json({
      success: true,
      message: 'Profile image uploaded successfully',
      profileImageUrl: dataUrl
    });

  } catch (error) {
    console.error('Upload profile image file error:', error);
    
    // Check if it's a database column size error
    if (error instanceof Error && error.message.includes('value too long')) {
      return NextResponse.json(
        { error: 'Image file is too large. Please try a smaller image file (under 2MB).' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

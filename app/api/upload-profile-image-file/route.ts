import { env } from 'cloudflare:workers';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateUserProfile } from 'app/db';

type AvatarEnv = {
  AVATARS?: R2Bucket;
};

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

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

    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    const ext = EXT_BY_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a JPG, PNG, GIF, or WebP image.' },
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Please upload an image smaller than 5MB for optimal performance.' },
        { status: 400 }
      );
    }

    const bucket = (env as unknown as AvatarEnv).AVATARS;
    if (!bucket) {
      return NextResponse.json(
        { error: 'Avatar storage is not configured' },
        { status: 500 }
      );
    }

    const bytes = await file.arrayBuffer();
    const r2Key = `avatars/user-${userInfo.id}.${ext}`;
    await bucket.put(r2Key, bytes, {
      httpMetadata: { contentType: file.type },
    });

    await updateUserProfile(userInfo.id, { profileImageUrl: `r2:${r2Key}` });

    return NextResponse.json({
      success: true,
      message: 'Profile image uploaded successfully',
      profileImageUrl: `/api/avatar/${userInfo.id}?v=${Date.now()}`,
    });
  } catch (error) {
    console.error('Upload profile image file error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

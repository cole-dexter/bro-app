import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedSession } from 'app/auth';
import { updateUserProfile, updateUserEmail, getUserByUsername, getUserByEmail } from 'app/db';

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

    return NextResponse.json({
      profile: {
        id: userInfo.id,
        username: userInfo.username,
        email: userInfo.email,
        emailVerified: userInfo.emailVerified,
        bio: userInfo.bio,
        displayName: userInfo.displayName,
        profileImageUrl: userInfo.profileImageUrl || ''
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userInfo = await getVerifiedSession();
    if (!userInfo) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { action, data } = await request.json<{ action: string; data: Record<string, string> }>();

    if (action === 'updateProfile') {
      // Update basic profile information
      const { bio, displayName } = data || {};
      
      if (bio !== undefined && String(bio).length > 500) {
        return NextResponse.json(
          { error: 'Bio must be 500 characters or less' },
          { status: 400 }
        );
      }

      if (displayName !== undefined && String(displayName).length > 64) {
        return NextResponse.json(
          { error: 'Display name must be 64 characters or less' },
          { status: 400 }
        );
      }

      await updateUserProfile(userInfo.id, { bio, displayName });

      return NextResponse.json({
        success: true,
        message: 'Profile updated successfully'
      });

    } else if (action === 'changeUsername') {
      // Change username
      const { newUsername } = data || {};
      
      if (!newUsername || newUsername.length < 3 || newUsername.length > 32) {
        return NextResponse.json(
          { error: 'Username must be between 3 and 32 characters' },
          { status: 400 }
        );
      }

      if (!/^[a-zA-Z0-9_-]+$/.test(newUsername)) {
        return NextResponse.json(
          { error: 'Username can only contain letters, numbers, underscores, and hyphens' },
          { status: 400 }
        );
      }

      // Check if username is already taken
      const existingUsers = await getUserByUsername(newUsername);
      if (existingUsers.length > 0 && existingUsers[0].id !== userInfo.id) {
        return NextResponse.json(
          { error: 'Username is already taken' },
          { status: 400 }
        );
      }

      await updateUserProfile(userInfo.id, { username: newUsername });

      return NextResponse.json({
        success: true,
        message: 'Username changed successfully'
      });

    } else if (action === 'changeEmail') {
      // Change email (requires verification)
      const { newEmail } = data || {};
      
      if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        return NextResponse.json(
          { error: 'Invalid email format' },
          { status: 400 }
        );
      }

      // Check if email is already taken
      const existingUsers = await getUserByEmail(newEmail);
      if (existingUsers.length > 0 && existingUsers[0].id !== userInfo.id) {
        return NextResponse.json(
          { error: 'Email is already taken' },
          { status: 400 }
        );
      }

      await updateUserEmail(userInfo.id, newEmail);

      return NextResponse.json({
        success: true,
        message: 'Email changed successfully. Please verify your new email address.',
        requiresVerification: true
      });

    } else if (action === 'updateProfileImage') {
      // Update profile image
      const { profileImageUrl } = data || {};
      
      if (!profileImageUrl) {
        return NextResponse.json(
          { error: 'Profile image URL is required' },
          { status: 400 }
        );
      }

      // Validate URL format & safe protocol
      try {
        const parsed = new URL(profileImageUrl);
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

      await updateUserProfile(userInfo.id, { profileImageUrl });

      return NextResponse.json({
        success: true,
        message: 'Profile image updated successfully'
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be "updateProfile", "changeUsername", "changeEmail", or "updateProfileImage"' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

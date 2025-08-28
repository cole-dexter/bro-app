import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserById, updateUserProfile, updateUserEmail, getUserByUsername, getUserByEmail } from 'app/db';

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

    // Get full user profile from database
    const users = await getUserById(userInfo.id);
    if (users.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const profile = users[0];
    return NextResponse.json({
      profile: {
        id: profile.id,
        username: profile.username,
        email: profile.email,
        emailVerified: profile.emailVerified,
        bio: profile.bio || '',
        displayName: profile.displayName || '',
        profileImageUrl: profile.profileImageUrl || ''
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

    const { action, data } = await request.json();

    if (action === 'updateProfile') {
      // Update basic profile information
      const { bio, displayName } = data;
      
      if (bio !== undefined && bio.length > 500) {
        return NextResponse.json(
          { error: 'Bio must be 500 characters or less' },
          { status: 400 }
        );
      }

      if (displayName !== undefined && displayName.length > 64) {
        return NextResponse.json(
          { error: 'Display name must be 64 characters or less' },
          { status: 400 }
        );
      }

      const result = await updateUserProfile(userInfo.id, { bio, displayName });
      console.log('Profile updated:', result);

      return NextResponse.json({
        success: true,
        message: 'Profile updated successfully'
      });

    } else if (action === 'changeUsername') {
      // Change username
      const { newUsername } = data;
      
      if (!newUsername || newUsername.length < 3 || newUsername.length > 32) {
        return NextResponse.json(
          { error: 'Username must be between 3 and 32 characters' },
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

      const result = await updateUserProfile(userInfo.id, { username: newUsername });
      console.log('Username changed:', result);

      return NextResponse.json({
        success: true,
        message: 'Username changed successfully'
      });

    } else if (action === 'changeEmail') {
      // Change email (requires verification)
      const { newEmail } = data;
      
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

      const result = await updateUserEmail(userInfo.id, newEmail);
      console.log('Email changed:', result);

      return NextResponse.json({
        success: true,
        message: 'Email changed successfully. Please verify your new email address.',
        requiresVerification: true
      });

    } else if (action === 'updateProfileImage') {
      // Update profile image
      const { profileImageUrl } = data;
      
      if (!profileImageUrl) {
        return NextResponse.json(
          { error: 'Profile image URL is required' },
          { status: 400 }
        );
      }

      // Validate URL format
      try {
        new URL(profileImageUrl);
      } catch {
        return NextResponse.json(
          { error: 'Invalid image URL format' },
          { status: 400 }
        );
      }

      const result = await updateUserProfile(userInfo.id, { profileImageUrl });
      console.log('Profile image updated:', result);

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

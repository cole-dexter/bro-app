import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import ProfileImage from '../../components/profile-image';
import FriendActions from '../../components/friend-actions';
import { headers } from 'next/headers';

interface PublicProfilePageProps {
  params: {
    username: string;
  };
}

async function getUserByUsername(username: string) {
  try {
    // Get the host from headers for server-side rendering
    const headersList = headers();
    const host = headersList.get('host');
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${host}`;
    
    const apiUrl = `${baseUrl}/api/profile/${username}`;
    
    const response = await fetch(apiUrl, {
      cache: 'no-store'
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = params;
  const userData = await getUserByUsername(username);

  if (!userData || !userData.profile) {
    notFound();
  }

  const profile = userData.profile;

  // Get current user info from cookies
  const cookieStore = cookies();
  const userInfoCookie = cookieStore.get('user-info');
  let currentUserId: string | null = null;
  
  if (userInfoCookie) {
    try {
      const userInfo = JSON.parse(userInfoCookie.value);
      currentUserId = userInfo.id;
    } catch {
      // User not logged in or invalid session
    }
  }

  // Don't show friend actions if viewing own profile or not logged in
  const showFriendActions = currentUserId && currentUserId !== profile.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-sm border-b border-white/20">
        <div className="flex items-center space-x-4">
          <Link href="/protected" className="flex items-center">
            <span className="text-gray-400">←</span>
            <span className="text-gray-600 ml-2">Dashboard</span>
          </Link>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">Profile</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">
            Viewing profile of <span className="font-semibold text-gray-900">{profile.username || profile.email}</span>
          </span>
        </div>
      </nav>

      {/* Profile Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
          {/* Profile Image */}
          <div className="flex justify-center mb-6">
            <ProfileImage
              src={profile.profileImageUrl}
              alt={profile.username || profile.email}
              size="xl"
              fallbackText={profile.username || profile.email}
            />
          </div>

          {/* Profile Info */}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {profile.displayName || profile.username || profile.email}
          </h1>
          
          {profile.username && (
            <p className="text-lg text-gray-600 mb-4">
              @{profile.username}
            </p>
          )}

          {profile.bio && (
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {profile.bio}
            </p>
          )}

          {/* Email Verification Status */}
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-100">
            <span className={`w-2 h-2 rounded-full ${
              profile.emailVerified ? 'bg-green-500' : 'bg-yellow-500'
            }`}></span>
            <span className="text-sm text-gray-600">
              {profile.emailVerified ? 'Email Verified' : 'Email Unverified'}
            </span>
          </div>

          {/* Friend Actions */}
          {showFriendActions && (
            <div className="mt-6">
              <FriendActions
                targetUserId={profile.id}
                targetUsername={profile.username || profile.email}
                currentUserId={currentUserId!}
              />
            </div>
          )}
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-8">
          <Link 
            href="/protected"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-2xl hover:bg-blue-700 transition-colors"
          >
            <span className="mr-2">←</span>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

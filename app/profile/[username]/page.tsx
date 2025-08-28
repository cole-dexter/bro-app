import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ProfileImage from '../../components/profile-image';

interface PublicProfilePageProps {
  params: {
    username: string;
  };
}

async function getUserByUsername(username: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const apiUrl = `${baseUrl}/api/profile/${username}`;
    
    console.log('Fetching user profile from:', apiUrl);
    
    const response = await fetch(apiUrl, {
      cache: 'no-store'
    });
    
    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);
    
    if (!response.ok) {
      console.log('Response not ok, status:', response.status);
      return null;
    }
    
    const data = await response.json();
    console.log('Response data:', data);
    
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

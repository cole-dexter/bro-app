import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SearchFriendsForm from './search-friends-form';

export default async function SearchFriendsPage() {
  const cookieStore = cookies();
  const userInfoCookie = cookieStore.get('user-info');
  
  if (!userInfoCookie) {
    redirect('/login');
  }
  
  let userInfo;
  try {
    userInfo = JSON.parse(userInfoCookie.value);
  } catch {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-sm border-b border-white/20">
        <div className="flex items-center space-x-4">
          <a href="/protected" className="flex items-center">
            <span className="text-gray-400">←</span>
            <span className="text-gray-600 ml-2">Dashboard</span>
          </a>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">Search Friends</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-gray-900">{userInfo.username || userInfo.email}</span>
          </span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Find Your Friends</h1>
          <p className="text-xl text-gray-600">Search for friends by username or email to start connecting on Bro</p>
        </div>

        {/* Search Form */}
        <SearchFriendsForm currentUserId={userInfo.id} />
      </div>
    </div>
  );
}

import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';

export default async function ProtectedPage() {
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
          <Link href="/" className="flex items-center">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro Logo"
              width={100}
              height={35}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">Dashboard</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-gray-900">{userInfo.username || userInfo.email}</span>
          </span>
          <SignOut />
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Bro!</h1>
          <p className="text-xl text-gray-600">Ready to connect with your friends?</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <span className="text-white text-3xl">👥</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Find Friends</h3>
            <p className="text-gray-600 mb-6">Search for friends by username or email to start connecting.</p>
            <button className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              Search Friends
            </button>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center mx-auto mb-6 shadow-lg">
              <span className="text-white text-3xl">💬</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Send Bro</h3>
            <p className="text-gray-600 mb-6">Tap to instantly send &quot;Bro&quot; to your connected friends.</p>
            <button className="px-8 py-3 bg-green-600 text-white font-semibold rounded-2xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              Send Bro
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Recent Activity</h3>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 text-2xl">📱</span>
            </div>
            <p className="text-gray-500">No activity yet. Start connecting with friends to see your Bro interactions!</p>
          </div>
        </div>

        {/* User Info */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <span>Logged in as:</span>
            <span className="font-semibold text-gray-700">{userInfo.username || userInfo.email}</span>
            {userInfo.username && (
              <>
                <span>•</span>
                <span>Email: {userInfo.email}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SignOut() {
  return (
    <form
      action={async () => {
        'use server';
        const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/signout`, {
          method: 'POST',
        });
        if (response.ok) {
          // Redirect to home page after logout
          window.location.href = '/';
        }
      }}
    >
      <button 
        type="submit" 
        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-2xl hover:bg-gray-200 transition-all duration-200 font-medium"
      >
        Sign out
      </button>
    </form>
  );
}

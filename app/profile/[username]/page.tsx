import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import ProfileImage from '../../components/profile-image';
import FriendActions from '../../components/friend-actions';
import AppNav from '../../components/app-nav';

interface PublicProfilePageProps {
  params: {
    username: string;
  };
}

async function getUserByUsername(username: string) {
  try {
    const headersList = headers();
    const host = headersList.get('host');
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${host}`;

    const response = await fetch(`${baseUrl}/api/profile/${username}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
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

  const cookieStore = cookies();
  const userInfoCookie = cookieStore.get('user-info');
  let currentUserId: string | null = null;
  let currentUser: { username?: string; email?: string; profileImageUrl?: string } | null =
    null;

  if (userInfoCookie) {
    try {
      const userInfo = JSON.parse(userInfoCookie.value);
      currentUserId = userInfo.id;
      currentUser = userInfo;
    } catch {
      // ignore
    }
  }

  const showFriendActions = currentUserId && currentUserId !== profile.id;

  return (
    <div className="app-shell">
      {currentUser ? (
        <AppNav
          username={currentUser.username}
          email={currentUser.email}
          profileImageUrl={currentUser.profileImageUrl}
        />
      ) : (
        <nav className="flex items-center justify-between px-6 py-4">
          <Link href="/" className="font-semibold tracking-tight text-[var(--ink)]">
            Bro
          </Link>
          <Link href="/login" className="btn-primary">
            Log in
          </Link>
        </nav>
      )}

      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="surface rounded-[1.5rem] p-8 text-center fade-up">
          <div className="mb-6 flex justify-center">
            <ProfileImage
              src={profile.profileImageUrl}
              alt={profile.username || profile.email}
              size="xl"
              fallbackText={profile.username || profile.email}
            />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)]">
            {profile.displayName || profile.username || profile.email}
          </h1>

          {profile.username && (
            <p className="mt-1 text-[var(--ink-soft)]">@{profile.username}</p>
          )}

          {profile.bio && (
            <p className="mx-auto mt-4 max-w-md text-[var(--ink-soft)]">{profile.bio}</p>
          )}

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--mist)]/50 px-4 py-2">
            <span
              className={`h-2 w-2 rounded-full ${
                profile.emailVerified ? 'bg-[var(--accent)]' : 'bg-amber-500'
              }`}
            />
            <span className="text-sm text-[var(--ink-soft)]">
              {profile.emailVerified ? 'Verified' : 'Unverified'}
            </span>
          </div>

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

        <div className="mt-8 text-center">
          <Link href="/protected" className="btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

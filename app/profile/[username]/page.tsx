import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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
      currentUserId = String(userInfo.id);
      currentUser = userInfo;
    } catch {
      // ignore invalid cookie
    }
  }

  const isOwnProfile = currentUserId !== null && currentUserId === String(profile.id);
  const showFriendActions = currentUserId !== null && !isOwnProfile;

  return (
    <div className="app-shell">
      {currentUser ? (
        <AppNav
          username={currentUser.username}
          email={currentUser.email}
          profileImageUrl={currentUser.profileImageUrl}
        />
      ) : (
        <header className="border-b border-[var(--mist)] bg-[var(--paper)]/90 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/">
              <Image
                src="/logo/logo_black_small.png"
                alt="Bro"
                width={92}
                height={30}
                className="h-8 w-auto"
                priority
              />
            </Link>
            <Link href="/login" className="btn-primary px-5 py-2.5 text-sm">
              Log in
            </Link>
          </nav>
        </header>
      )}

      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-12">
        <div className="surface rounded-[1.75rem] p-8 text-center fade-up">
          <div className="mb-5 flex justify-center">
            <ProfileImage
              src={profile.profileImageUrl}
              alt={profile.username || profile.email}
              size="xl"
              fallbackText={profile.username || profile.email}
            />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            {profile.displayName || profile.username || profile.email}
          </h1>

          {profile.username && (
            <p className="mt-1 text-sm font-medium text-[var(--ink-soft)]">
              @{profile.username}
            </p>
          )}

          {profile.bio && (
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">
              {profile.bio}
            </p>
          )}

          <div className="mt-5 flex justify-center">
            <span
              className={`chip ${
                profile.emailVerified
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--accent-soft)] text-[var(--ink)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  profile.emailVerified ? 'bg-[var(--success)]' : 'bg-[var(--accent-strong)]'
                }`}
              />
              {profile.emailVerified ? 'Verified account' : 'Unverified'}
            </span>
          </div>

          {isOwnProfile && (
            <div className="mt-6">
              <Link href="/profile" className="btn-secondary text-sm">
                Edit profile
              </Link>
            </div>
          )}

          {showFriendActions && (
            <div className="mt-6">
              <FriendActions
                targetUserId={String(profile.id)}
                targetUsername={profile.username || profile.email}
                currentUserId={currentUserId!}
              />
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href={currentUser ? '/protected' : '/'}
            className="btn-ghost text-sm"
          >
            ← Back to {currentUser ? 'home' : 'Bro'}
          </Link>
        </div>
      </main>
    </div>
  );
}

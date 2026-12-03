import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getUserByUsername } from 'app/db';
import ProfileImage from '../../components/profile-image';
import FriendActions from '../../components/friend-actions';
import AppNav from '../../components/app-nav';
import BrandLogo from '../../components/brand-logo';
import ThemeToggle from '../../components/theme-toggle';
import GlassSurface from '../../components/glass-surface';

export const dynamic = 'force-dynamic';

interface PublicProfilePageProps {
  params: Promise<{
    username: string;
  }> | {
    username: string;
  };
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = await params;

  let profile = null;
  try {
    const users = await getUserByUsername(decodeURIComponent(username));
    profile = users[0] ?? null;
  } catch (error) {
    console.error('Error fetching public profile:', error);
  }

  if (!profile) {
    notFound();
  }

  const cookieStore = await cookies();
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
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4">
          <div className="mx-auto max-w-5xl">
            <GlassSurface
              variant="bar"
              contentClassName="flex items-center justify-between px-4 py-2.5 sm:px-5"
            >
              <Link href="/">
                <BrandLogo className="h-8 w-auto" width={92} height={30} priority />
              </Link>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Link href="/login" className="btn-primary px-5 py-2 text-sm">
                  Log in
                </Link>
              </div>
            </GlassSurface>
          </div>
        </header>
      )}

      <main
        className={`mx-auto w-full max-w-xl flex-1 px-4 pt-8 sm:px-6 sm:pt-12 ${
          currentUser ? 'pb-28 sm:pb-12' : 'pb-12'
        }`}
      >
        <div className="fade-up">
          <GlassSurface variant="panel" contentClassName="p-6 text-center sm:p-8">
            <div className="mb-5 flex justify-center">
              <ProfileImage
                src={profile.profileImageUrl ? `/api/avatar/${profile.id}` : null}
                alt={profile.username || profile.email || 'User'}
                size="xl"
                fallbackText={profile.username || profile.email || 'BR'}
              />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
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
                <Link href="/profile" className="btn-secondary min-h-[44px] text-sm">
                  Edit profile
                </Link>
              </div>
            )}

            {showFriendActions && (
              <div className="mt-6">
                <FriendActions
                  targetUserId={String(profile.id)}
                  targetUsername={profile.username || profile.email || 'friend'}
                  currentUserId={currentUserId!}
                />
              </div>
            )}
          </GlassSurface>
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

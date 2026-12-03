import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUserById, getAllActivity, getFriends } from 'app/db';
import BroWorkspace from './bro-workspace';
import type { WorkspaceTab } from '../components/app-nav';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Home',
};

const VALID_TABS: WorkspaceTab[] = ['home', 'send-bro', 'bro-book', 'profile'];

interface ProtectedPageProps {
  searchParams?: Promise<{
    tab?: string;
  }> | {
    tab?: string;
  };
}

export default async function ProtectedPage({ searchParams }: ProtectedPageProps) {
  const cookieStore = await cookies();
  const userInfoCookie = cookieStore.get('user-info');

  if (!userInfoCookie) {
    redirect('/login');
  }

  let cookieUser: {
    id: number | string;
    username?: string;
    email?: string;
    profileImageUrl?: string | null;
  };
  try {
    cookieUser = JSON.parse(userInfoCookie.value);
  } catch {
    redirect('/login');
  }

  const userId = Number(cookieUser.id);
  let displayName = '';
  let username = cookieUser.username || '';
  let email = cookieUser.email || '';
  let profileImageUrl: string | null = cookieUser.profileImageUrl || null;
  let initialActivity: any[] = [];
  let initialFriends: any[] = [];

  try {
    const [users, activity, friends] = await Promise.all([
      getUserById(userId),
      getAllActivity(userId),
      getFriends(userId),
    ]);

    if (users.length > 0) {
      displayName = users[0].displayName || '';
      username = users[0].username || username;
      email = users[0].email || email;
      profileImageUrl = users[0].profileImageUrl ? `/api/avatar/${users[0].id}` : null;
    }

    // Serialize Date fields cleanly for Client Component hydration
    initialActivity = JSON.parse(JSON.stringify(activity));
    initialFriends = JSON.parse(JSON.stringify(friends));
  } catch (error) {
    console.error('Error loading workspace data:', error);
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const requestedTab = resolvedSearchParams?.tab as WorkspaceTab | undefined;
  const initialTab: WorkspaceTab =
    requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : 'home';

  return (
    <BroWorkspace
      initialTab={initialTab}
      initialActivity={initialActivity}
      initialFriends={initialFriends}
      user={{
        id: String(cookieUser.id),
        username,
        displayName,
        email,
        profileImageUrl,
      }}
    />
  );
}

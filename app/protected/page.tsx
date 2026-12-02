import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUserById } from 'app/db';
import BroWorkspace from './bro-workspace';
import type { WorkspaceTab } from '../components/app-nav';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Home',
};

const VALID_TABS: WorkspaceTab[] = ['home', 'send-bro', 'bro-book', 'profile'];

interface ProtectedPageProps {
  searchParams?: {
    tab?: string;
  };
}

export default async function ProtectedPage({ searchParams }: ProtectedPageProps) {
  const cookieStore = cookies();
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

  let displayName = '';
  let username = cookieUser.username || '';
  let email = cookieUser.email || '';
  let profileImageUrl: string | null = cookieUser.profileImageUrl || null;

  try {
    const users = await getUserById(Number(cookieUser.id));
    if (users.length > 0) {
      displayName = users[0].displayName || '';
      username = users[0].username || username;
      email = users[0].email || email;
      profileImageUrl = users[0].profileImageUrl || null;
    }
  } catch (error) {
    console.error('Error loading user profile on Home:', error);
  }

  const requestedTab = searchParams?.tab as WorkspaceTab | undefined;
  const initialTab: WorkspaceTab =
    requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : 'home';

  return (
    <BroWorkspace
      initialTab={initialTab}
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

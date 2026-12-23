import { pushKey } from 'app/lib/push';
import { redirect } from 'next/navigation';
import { getVerifiedSession } from 'app/auth';
import { getAllActivity, getFriends } from 'app/db';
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
  const session = await getVerifiedSession();

  if (!session) {
    redirect('/login');
  }

  const [activity, friends] = await Promise.all([
    getAllActivity(session.id),
    getFriends(session.id),
  ]);

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const requestedTab = resolvedSearchParams?.tab as WorkspaceTab | undefined;
  const initialTab: WorkspaceTab =
    requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : 'home';

  return (
    <BroWorkspace
      publicKey={pushKey()}
      initialTab={initialTab}
      initialActivity={JSON.parse(JSON.stringify(activity))}
      initialFriends={friends.map(({ id, username, displayName, profileImageUrl, broCount }) => ({
        id, username: username || '', displayName, profileImageUrl, broCount,
      }))}
      user={{
        id: String(session.id),
        username: session.username,
        displayName: session.displayName,
        email: session.email,
        profileImageUrl: session.profileImageUrl,
      }}
    />
  );
}

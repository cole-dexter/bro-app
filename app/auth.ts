import { cookies } from 'next/headers';

export interface SessionUser {
  id: number;
  email: string;
  username: string;
  emailVerified: boolean;
}

export async function auth(): Promise<{ user: SessionUser } | null> {
  const cookieStore = await cookies();
  const authSession = cookieStore.get('auth-session');
  const userInfoCookie = cookieStore.get('user-info');

  if (!authSession || !userInfoCookie) {
    return null;
  }

  try {
    const user = JSON.parse(userInfoCookie.value) as SessionUser;
    if (!user?.id) return null;
    return { user };
  } catch {
    return null;
  }
}

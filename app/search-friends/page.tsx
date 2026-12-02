import { redirect } from 'next/navigation';

export default function SearchFriendsRedirectPage() {
  redirect('/protected?tab=bro-book');
}

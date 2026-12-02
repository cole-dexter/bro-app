import { redirect } from 'next/navigation';

export default function SendBroRedirectPage() {
  redirect('/protected?tab=send-bro');
}

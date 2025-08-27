import LoginForm from './login-form';

// Force dynamic rendering to prevent static generation
export const dynamic = 'force-dynamic';

export default function Login() {
  return <LoginForm />;
}

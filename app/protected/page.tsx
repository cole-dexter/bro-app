import { auth, signOut } from 'app/auth';

export default async function ProtectedPage() {
  let session = await auth();

  return (
    <div className="flex h-screen bg-black">
      <div className="w-screen h-screen flex flex-col space-y-5 justify-center items-center text-white">
        <div className="text-center">
          <p className="text-lg">Welcome back!</p>
          <p className="text-sm text-gray-300">
            Logged in as: <span className="font-semibold">{session?.user?.username || session?.user?.email}</span>
          </p>
          {session?.user?.username && (
            <p className="text-xs text-gray-400 mt-1">
              Email: {session?.user?.email}
            </p>
          )}
        </div>
        <SignOut />
      </div>
    </div>
  );
}

function SignOut() {
  return (
    <form
      action={async () => {
        'use server';
        await signOut();
      }}
    >
      <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors">
        Sign out
      </button>
    </form>
  );
}

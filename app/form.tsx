export function Form({
  action,
  children,
  includeUsername = false,
  isLogin = false,
}: {
  action: any;
  children: React.ReactNode;
  includeUsername?: boolean;
  isLogin?: boolean;
}) {
  return (
    <form
      action={action}
      className="space-y-6"
    >
      {includeUsername && (
        <div>
          <label
            htmlFor="username"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            placeholder="johndoe"
            autoComplete="username"
            required
            minLength={3}
            maxLength={32}
            pattern="[a-zA-Z0-9_-]+"
            title="Username can only contain letters, numbers, underscores, and hyphens"
            className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
          />
        </div>
      )}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {isLogin ? 'Email or Username' : 'Email Address'}
        </label>
        <input
          id="email"
          name="email"
          type={isLogin ? 'text' : 'email'}
          placeholder={isLogin ? 'user@acme.com or johndoe' : 'user@acme.com'}
          autoComplete={isLogin ? 'username' : 'email'}
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
        />
      </div>
      {children}
    </form>
  );
}

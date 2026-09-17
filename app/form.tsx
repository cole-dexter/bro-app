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
    <form action={action} className="space-y-5">
      {includeUsername && (
        <div>
          <label htmlFor="username" className="mb-2 block text-sm font-medium text-[var(--ink)]">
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
            className="field-input"
          />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[var(--ink)]">
          {isLogin ? 'Email or username' : 'Email address'}
        </label>
        <input
          id="email"
          name="email"
          type={isLogin ? 'text' : 'email'}
          placeholder={isLogin ? 'you@email.com or johndoe' : 'you@email.com'}
          autoComplete={isLogin ? 'username' : 'email'}
          required
          className="field-input"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-[var(--ink)]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="field-input"
        />
      </div>
      {children}
    </form>
  );
}

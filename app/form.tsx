'use client';

import { useState } from 'react';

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
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-4">
      {includeUsername && (
        <div>
          <label
            htmlFor="username"
            className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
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
            pattern="[a-zA-Z0-9_\-]+"
            title="Username can only contain letters, numbers, underscores, and hyphens"
            className="field-input"
          />
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            3–32 characters: letters, numbers, underscores, or hyphens.
          </p>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
        >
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
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            minLength={6}
            required
            className="field-input pr-16"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div className="pt-1">{children}</div>
    </form>
  );
}

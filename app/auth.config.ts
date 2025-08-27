import { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  providers: [
    // added later in auth.ts since it requires bcrypt which is only compatible with Node.js
    // while this file is also used in non-Node.js environments
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      let isLoggedIn = !!auth?.user;
      let isOnDashboard = nextUrl.pathname.startsWith('/protected');
      let isOnLoginPage = nextUrl.pathname === '/login';
      let isOnRegisterPage = nextUrl.pathname === '/register';
      let isOnVerifyPage = nextUrl.pathname === '/verify-email';

      // If user is on dashboard, check if they're authenticated
      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false; // Redirect unauthenticated users to login page
      }

      // If user is authenticated and trying to access auth pages, redirect to dashboard
      if (isLoggedIn && (isOnLoginPage || isOnRegisterPage || isOnVerifyPage)) {
        return Response.redirect(new URL('/protected', nextUrl));
      }

      // Allow access to all other pages
      return true;
    },
  },
} satisfies NextAuthConfig;

import type { NextAuthConfig } from "next-auth";

// Lightweight config used by middleware (runs on the Edge Runtime, which
// can't bundle Prisma or bcrypt). The full config in auth.ts adds the
// Credentials provider and Prisma adapter for everywhere else.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
      if (isDashboard) return isLoggedIn;
      return true;
    },
  },
} satisfies NextAuthConfig;
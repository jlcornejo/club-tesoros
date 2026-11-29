import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';

export const authConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const userRole = auth?.user?.role;
      
      const isOnDashboard = nextUrl.pathname.startsWith('/mis-ferias') || 
                           nextUrl.pathname.startsWith('/mis-productos');
      const isOnAdmin = nextUrl.pathname.startsWith('/admin');
      const isOnNewFeria = nextUrl.pathname === '/ferias/nueva';

      // Rutas de admin requieren estar logueado y ser admin
      if (isOnAdmin) {
        if (!isLoggedIn) return false; // redirige a /login
        if (userRole !== 'admin') return Response.redirect(new URL('/', nextUrl));
        return true;
      }

      // Rutas protegidas requieren estar logueado
      if (isOnDashboard || isOnNewFeria) {
        return isLoggedIn;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role || 'user';
      }
      // El rol nunca se acepta desde el cliente (no se maneja trigger 'update').
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as 'admin' | 'user';
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

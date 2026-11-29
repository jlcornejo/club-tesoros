import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Next.js 16: "proxy" reemplaza a "middleware". Usa solo la config sin adapter
// (compatible con el runtime del proxy) y aplica el callback `authorized`.
export const { auth: proxy } = NextAuth(authConfig);
export default proxy;

export const config = {
  matcher: ['/admin/:path*', '/mis-ferias/:path*', '/mis-productos/:path*', '/ferias/nueva'],
};

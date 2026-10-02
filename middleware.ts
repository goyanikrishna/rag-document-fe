import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PublicRoutes, ProtectedRoutes } from '@/config/routes';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  const isPublicRoute = Object.values(PublicRoutes).some((route) =>
    pathname.startsWith(route),
  );
  const isProtectedRoute = Object.values(ProtectedRoutes).some((route) =>
    pathname.startsWith(route),
  );
  const isRootRoute = pathname === '/';

  // 1. If not authenticated, prevent access to protected routes
  if (!token && isProtectedRoute) {
    const loginUrl = new URL(PublicRoutes.LOGIN, request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If already authenticated, prevent access to public routes (e.g. login, register)
  if (token && isPublicRoute) {
    return NextResponse.redirect(new URL(ProtectedRoutes.DOCUMENTS, request.url));
  }

  // 3. Handle root path redirect
  if (isRootRoute) {
    if (token) {
      return NextResponse.redirect(
        new URL(ProtectedRoutes.DOCUMENTS, request.url),
      );
    }
    return NextResponse.redirect(new URL(PublicRoutes.LOGIN, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/register', '/documents/:path*', '/query/:path*'],
};

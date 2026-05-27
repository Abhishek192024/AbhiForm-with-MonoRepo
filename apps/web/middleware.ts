import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export default async function middleware(req: NextRequest) {
  const isProtectedRoute =
    req.nextUrl.pathname.startsWith("/dashboard") || req.nextUrl.pathname.startsWith("/forms");

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });

  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.href);
    return Response.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/forms/:path*"],
};

import { NextResponse } from "next/server";

export function proxy(request) {
  const hasToken = request.cookies.has("token");

  if (!hasToken) {
    const { pathname, search } = request.nextUrl;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/bookings/:path*"],
};

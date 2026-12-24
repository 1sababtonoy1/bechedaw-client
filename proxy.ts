import { NextResponse, type NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

// A quick check that sends visitors to log in and brings them back after. It
// only looks for the cookie; requireArea() and requireBuyer() do the real check in each page.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next()

  const { pathname, search } = request.nextUrl
  const login = new URL("/login", request.url)
  login.searchParams.set("next", pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/payment/:path*"],
}

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { buildCsp, createNonce } from "@/lib/csp";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // The admin area needs a valid session (the login page itself excepted). The token is checked
  // first, on every request, so no part of the URL decides whether the check runs; public
  // visitors have no session cookie, so for them this returns at once.
  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!session && isAdmin && pathname !== "/admin/login") {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Every page gets its own nonce. Next.js reads it from the request's CSP header while
  // rendering and adds it to its scripts; the browser gets the same policy in the response.
  const nonce = createNonce();
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set("content-security-policy", csp);
  return res;
}

export const config = {
  // Pages only: API routes, build files and public files (anything with a file extension) skip this.
  matcher: ["/((?!api/|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};

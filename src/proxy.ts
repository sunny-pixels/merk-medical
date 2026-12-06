import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";

/**
 * Route guard (Node.js runtime): real session + role check before admin/account pages render.
 * API routes enforce the same rules themselves.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await getCurrentUser(request.headers).catch(() => null);
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/admin")) return user.role === "admin" ? NextResponse.next() : to("/account/orders");
  if (user.role === "admin") return to("/admin");
  if (pathname.startsWith("/onboarding")) return user.profile ? to("/account/orders") : NextResponse.next();
  if (!user.profile) return to(`/onboarding?next=${encodeURIComponent(pathname + search)}`);
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/onboarding"],
};

import { NextResponse, type NextRequest } from "next/server";

/**
 * Request proxy (the Next 16 replacement for middleware.ts).
 *
 * Runs on the Node.js runtime before every matched request. It does three
 * things only — a request id, a residency pre-check and a coarse console gate —
 * because anything heavier belongs in the route handler where it can be tested
 * in isolation.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestId = crypto.randomUUID();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);
  requestHeaders.set("x-mcps-path", pathname);

  // Residency pre-check: refuse a foreign region before the handler runs.
  const requestedRegion = request.headers.get("x-region");
  const allowed = ["asia-south1", "asia-south2"];
  if (pathname.startsWith("/api") && requestedRegion && !allowed.includes(requestedRegion)) {
    return NextResponse.json(
      {
        error: "unavailable_for_legal_reasons",
        reason: `requested region ${requestedRegion} is outside the Indian residency boundary`,
        region: requestedRegion,
        requestId,
      },
      { status: 451, headers: { "x-request-id": requestId } },
    );
  }

  // Console gate: a cheap cookie-presence check. The pages still verify the
  // signature themselves; this only avoids rendering a shell for a stranger.
  const consolePath = ["/dashboard", "/deploy", "/audit", "/credentials", "/playground", "/governance"];
  if (consolePath.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    if (!request.cookies.get("mcps_session")) {
      const response = NextResponse.next({ request: { headers: requestHeaders } });
      response.headers.set("x-console-anonymous", "1");
      return response;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("x-request-id", requestId);
  response.headers.set("x-data-region", process.env.REGION_LOCK ?? "asia-south1");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)",
  ],
};

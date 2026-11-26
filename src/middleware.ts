import { NextResponse, type NextRequest } from "next/server";

// Arabic keeps the existing canonical URL; English has a stable public URL.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();
  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    if (pathname.includes("/opengraph-image")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = req.nextUrl.clone();
  url.pathname = "/ar" + (pathname === "/" ? "" : pathname);
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};

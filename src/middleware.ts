import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type UserRole = "user" | "admin" | "vendor";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get authentication details from cookies
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value as UserRole | undefined;

  // Define routes
  const isAdminRoute = pathname.startsWith("/admin");

  // 1. Check authentication
  if (isAdminRoute && !token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 2. Allow public routes
  if (!isAdminRoute) {
    return NextResponse.next();
  }

  // 3. Check valid role
  if (!role || !["user", "admin", "vendor"].includes(role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 4. Admin access
  if (role === "admin") {
    return NextResponse.next();
  }

  // 5. User cannot access admin panel
  if (role === "user") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 6. Vendor access
  if (role === "vendor") {
    const vendorAllowedRoutes = ["/admin/dashboard", "/admin/products"];

    const isVendorAllowed = vendorAllowedRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    );

    if (isVendorAllowed) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};

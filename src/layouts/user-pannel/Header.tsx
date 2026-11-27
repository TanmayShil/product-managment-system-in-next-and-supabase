"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  ShoppingBag,
  Home,
  Info,
  Package,
  Mail,
  LogIn,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

import AuthDialog from "@/components/AuthDialog";
import DarkLightMode from "@/components/DarkLightMode";
import { Button } from "@/components/ui/button";
import useAuthStore from "@/store/useAuthStore";
import { toast } from "sonner";

const navLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "About Us", href: "/about-us", icon: Info },
  { name: "Products", href: "/products", icon: Package },
  { name: "Contact", href: "/contact", icon: Mail },
];

const Header = () => {
  const { openAuthDialog, role, token, user, userLogout } = useAuthStore();
  console.log("user", user);

  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = Boolean(token);
  const userRole = user?.role || role;
  const canAccessDashboard = role === "admin" || role === "vendor";
  // Only admin users can see the Admin Dashboard link.
  const dashboardLink =
    isAuthenticated && canAccessDashboard
      ? {
          name: "Admin Dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboard,
        }
      : null;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      const response = await userLogout();
      if (response.success) {
        toast.success(response.message);
        setMobileMenuOpen(false);
        router.push("/");
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-md transition-transform group-hover:scale-105">
            <ShoppingBag size={22} />
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-foreground">
              Shop<span className="text-green-600">Zone</span>
            </span>
            <span className="text-[10px] font-medium tracking-[2px] text-muted-foreground">
              YOUR SMART STORE
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                isActive(link.href)
                  ? "bg-green-600/10 text-green-600"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {link.name}
            </Link>
          ))}

          {/* Admin Dashboard */}
          {dashboardLink && (
            <Link
              href={dashboardLink.href}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                isActive(dashboardLink.href)
                  ? "bg-green-600/10 text-green-600"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <LayoutDashboard size={16} />
              Admin Dashboard
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <DarkLightMode />

          {isAuthenticated ? (
            <Button
              onClick={handleLogout}
              variant="outline"
              className="hidden rounded-lg px-5 sm:inline-flex"
            >
              <LogOut size={17} className="mr-2" />
              Logout
            </Button>
          ) : (
            <Button
              onClick={() => openAuthDialog()}
              className="hidden rounded-lg bg-green-600 px-5 text-white shadow-sm transition-all hover:bg-green-700 sm:inline-flex"
            >
              <LogIn size={17} className="mr-2" />
              Login
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-background px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive(link.href)
                      ? "bg-green-600/10 text-green-600"
                      : "text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}

            {/* Mobile Admin Dashboard */}
            {dashboardLink && (
              <Link
                href={dashboardLink.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive(dashboardLink.href)
                    ? "bg-green-600/10 text-green-600"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                <LayoutDashboard size={18} />
                Admin Dashboard
              </Link>
            )}

            {/* Mobile Authentication */}
            {isAuthenticated ? (
              <Button
                onClick={handleLogout}
                variant="outline"
                className="mt-2 w-full"
              >
                <LogOut size={17} className="mr-2" />
                Logout
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthDialog();
                }}
                className="mt-2 w-full bg-green-600 text-white hover:bg-green-700"
              >
                <LogIn size={17} className="mr-2" />
                Login
              </Button>
            )}
          </nav>
        </div>
      )}

      <AuthDialog />
    </header>
  );
};

export default Header;

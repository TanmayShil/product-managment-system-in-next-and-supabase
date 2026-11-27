"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Tags,
  Package,
  ChevronRight,
  Store,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import useAuthStore from "@/store/useAuthStore";

// Define role types
type UserRole = "admin" | "vendor";

// Sidebar menu configuration
const sidebarMenus = [
  {
    title: "MAIN MENU",
    items: [
      {
        name: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "vendor"],
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Categories",
        href: "/admin/category",
        icon: Tags,
        roles: ["admin"],
      },
      {
        name: "Products",
        href: "/admin/products",
        icon: Package,
        roles: ["admin", "vendor"],
      },
      {
        name: "Users",
        href: "/admin/users",
        icon: Users,
        roles: ["admin"],
      },
    ],
  },
] satisfies {
  title: string;
  items: {
    name: string;
    href: string;
    icon: typeof LayoutDashboard;
    roles: UserRole[];
  }[];
}[];

const Sidebar = () => {
  const pathname = usePathname();

  const { role } = useAuthStore();

  const userRole = role as UserRole | null;

  // Filter sidebar menus according to user role
  const filteredMenus = sidebarMenus
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        userRole ? item.roles.includes(userRole) : false,
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <aside className="sticky top-16 flex h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col border-r border-emerald-100 bg-white dark:border-emerald-900 dark:bg-gray-950">
      {/* Sidebar Header */}
      <div className="border-b border-gray-100 px-5 py-5 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <Store size={21} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-gray-900 dark:text-white">
              Store Management
            </h2>

            <p className="text-xs text-gray-500">
              {userRole === "admin" ? "Admin Panel" : "Vendor Panel"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        {filteredMenus.map((section) => (
          <div key={section.title} className="space-y-2">
            <p className="px-3 text-[11px] font-bold tracking-widest text-gray-400">
              {section.title}
            </p>

            {section.items.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-md shadow-emerald-200 dark:shadow-none"
                      : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-400",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={19} />
                    <span>{item.name}</span>
                  </div>

                  {isActive && <ChevronRight size={17} />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-gray-100 p-4 dark:border-gray-800">
        <div className="rounded-xl bg-gradient-to-br from-green-50 to-emerald-100 p-4 dark:from-green-950 dark:to-emerald-950">
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            ShopZone {userRole === "admin" ? "Admin" : "Vendor"}
          </p>

          <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-400">
            Manage your products and store.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

import type { Metadata } from "next";
import type { ReactNode } from "react";

import Navbar from "@/layouts/admin-pannel/Navbar";
import Sidebar from "@/layouts/admin-pannel/Sidebar";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel | ShopZone",
    template: "%s | ShopZone Admin",
  },
  description: "ShopZone administration dashboard",
};

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      <Navbar />

      <div className="flex">
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
          {children}
        </main>
      </div>

    </div>
  );
}
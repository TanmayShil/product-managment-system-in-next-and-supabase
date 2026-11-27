"use client";

import { Bell, LogOut, ShieldCheck, Store, UserCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import useAuthStore from "@/store/useAuthStore";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const Navbar = () => {
  const router = useRouter();
  const { userLogout, user } = useAuthStore();

  // Get dynamic user details
  const userName = user?.name || "Guest User";
  const userEmail = user?.email || "";
  const userRole = user?.role?.toLowerCase() || "user";

  // Generate initials from user name
  const getInitials = (name: string) => {
    return name
      .trim()
      .split(/\s+/)
      .map((word: string) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // Dynamic role configuration

  const roleConfig = {
    admin: {
      label: "Administrator",
      panel: "Admin Panel",
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    vendor: {
      label: "Vendor",
      panel: "Vendor Panel",
      icon: Store,
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    user: {
      label: "Customer",
      panel: "My Account",
      icon: UserCircle,
      color: "bg-gray-100 text-gray-700 border-gray-200",
    },
  };

  const currentRole =
    roleConfig[user?.role?.toLowerCase() as keyof typeof roleConfig] ??
    roleConfig.user;

  const RoleIcon = currentRole.icon;

  const handleLogout = async () => {
    try {
      const response = await userLogout();

      if (response.success) {
        toast.success(response.message);
        router.push("/");
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Unable to logout. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 shadow-sm md:px-6">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <ShieldCheck size={22} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-gray-900">
            ShopZone
          </h1>

          <p className="text-xs text-gray-500">{currentRole.panel}</p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-gray-600 hover:bg-gray-100"
          aria-label="Notifications"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </Button>

        {/* User Profile */}
        <div className="flex items-center gap-3 border-l border-gray-200 pl-3 sm:pl-5">
          {/* Avatar */}
          <Avatar className="h-10 w-10 border border-gray-200">
            <AvatarFallback className="bg-emerald-100 font-semibold text-emerald-700">
              {getInitials(userName)}
            </AvatarFallback>
          </Avatar>

          {/* User Information */}
          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[160px] truncate text-sm font-semibold text-gray-900">
              {userName}
            </p>

            <p className="max-w-[160px] truncate text-xs text-gray-500">
              {userEmail}
            </p>
          </div>

          {/* Role Badge */}
          <div
            className={`hidden items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium capitalize sm:flex ${currentRole.color}`}
          >
            <RoleIcon size={13} />
            {currentRole.label}
          </div>

          {/* Logout */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

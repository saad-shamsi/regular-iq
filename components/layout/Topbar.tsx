"use client";

import { useState, useEffect } from "react";
import { Menu, LogOut, Bell, MapPin } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface UserData {
  _id: string;
  fullName: string;
  email: string;
  role: string;
}

interface BusinessData {
  city: string;
  state: string;
}

interface AlertData {
  _id: string;
  type: string;
}

interface TopbarProps {
  onMenuClick: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [activeAlertCount, setActiveAlertCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchTopbarData() {
      try {
        const [userRes, businessRes, alertsRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/businesses"),
          fetch("/api/alerts"),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (mounted) setUser(userData.user || null);
        } else if (mounted) {
          setUser(null);
        }

        if (businessRes.ok) {
          const businessData = await businessRes.json();
          const nextBusiness = businessData.business || businessData;
          if (mounted) {
            setBusiness({
              city: nextBusiness?.city || "",
              state: nextBusiness?.state || "",
            });
          }
        } else if (mounted) {
          setBusiness(null);
        }

        if (alertsRes.ok) {
          const alertsData = await alertsRes.json();
          const alerts = (alertsData.alerts || []) as AlertData[];
          if (mounted) setActiveAlertCount(alerts.length);
        } else if (mounted) {
          setActiveAlertCount(0);
        }
      } catch {
        if (mounted) {
          setUser(null);
          setBusiness(null);
          setActiveAlertCount(0);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchTopbarData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logged out successfully");
        router.push("/login");
        router.refresh();
      }
    } catch {
      toast.error("Logout failed");
    }
  };

  // Fallback display while loading or if no user
  const displayName = loading ? "Loading..." : user?.fullName || "Guest";
  const displayEmail = loading ? "" : user?.email || "";
  const avatarFallback = loading
    ? "..."
    : user?.fullName
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U";

  const locationLabel = business?.city && business?.state
    ? `${business.city}, ${business.state}`
    : "Location unavailable";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16">
      <div className="flex items-center justify-between h-full px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="hidden sm:flex items-center gap-2 px-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">{locationLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => router.push("/dashboard/alerts")}
            aria-label="Open alerts"
          >
            <Bell className="w-5 h-5 text-gray-500" />
            {activeAlertCount > 0 && (
              <Badge className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-danger-600 text-white text-[10px] border-2 border-white flex items-center justify-center">
                {activeAlertCount > 99 ? "99+" : activeAlertCount}
              </Badge>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(buttonVariants({ variant: "ghost" }), "flex items-center gap-2 px-2")}
              id="user-menu-trigger"
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-brand-100 text-brand-700 text-sm font-semibold">
                  {avatarFallback}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {displayName}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium text-gray-900">{displayName}</p>
                <p className="text-xs text-gray-500 truncate">{displayEmail}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings/profile">Profile Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings/billing">Billing</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-danger-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
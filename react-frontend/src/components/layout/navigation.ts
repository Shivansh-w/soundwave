import { Disc3, Home, Plus, type LucideIcon } from "lucide-react";
import type { UserRole } from "../../types";

export interface NavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  mobileLabel?: string;
}

export function getNavigationForRole(role: UserRole): NavigationItem[] {
  const links: NavigationItem[] = [
    { to: "/", label: "Home", icon: Home },
    { to: "/albums", label: "Albums", icon: Disc3 },
  ];
  if (role === "artist") {
    links.push({
      to: "/upload",
      label: "Upload track",
      icon: Plus,
      mobileLabel: "Upload",
    });
  }
  return links;
}

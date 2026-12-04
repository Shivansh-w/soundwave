import type { UserRole } from "../../types";

export interface NavigationItem {
  to: string;
  label: string;
  icon: string;
  mobileLabel?: string;
}

export function getNavigationForRole(role: UserRole): NavigationItem[] {
  const links: NavigationItem[] = [
    { to: "/", label: "Home", icon: "⌂" },
    { to: "/albums", label: "Albums", icon: "▤" },
  ];
  if (role === "artist") {
    links.push({
      to: "/upload",
      label: "Upload track",
      icon: "+",
      mobileLabel: "Upload",
    });
  }
  return links;
}

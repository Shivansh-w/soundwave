import { Link } from "react-router";
import type { NavigationItem } from "./navigation";

export function MobileNav({ navigation }: { navigation: NavigationItem[] }) {
  return (
    <div className="flex gap-2 text-sm md:hidden">
      {navigation.map((item) => (
        <Link key={item.to} to={item.to} className={item.to === "/" ? "font-bold text-white" : "text-white/60"}>
          {item.mobileLabel ?? item.label}
        </Link>
      ))}
    </div>
  );
}

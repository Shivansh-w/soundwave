import { Music2 } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { AuthUser } from "../../types";
import type { NavigationItem } from "./navigation";

export function Sidebar({
  user,
  navigation,
}: {
  user: AuthUser;
  navigation: NavigationItem[];
}) {
  const location = useLocation();
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col gap-5 p-3 md:flex">
      <div className="rounded-xl bg-[#151617] p-5">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-black tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#1ed760] text-black">
            <Music2 className="size-4" aria-hidden="true" />
          </span>
          soundwave
        </Link>
        <nav className="mt-7 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${location.pathname === item.to ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-[#151617] p-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">
          Your session
        </p>
        <div className="mt-4 rounded-lg bg-white/[0.04] p-3">
          <p className="truncate text-sm font-semibold">{user.username}</p>
          <p className="mt-1 truncate text-xs text-white/45">{user.role}</p>
        </div>
      </div>
    </aside>
  );
}

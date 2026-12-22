import { useLogout } from "../../hooks/useAuthMutations";
import { getErrorMessage } from "../../api";
import { Button } from "../ui/Button";
import { InlineAlert } from "../ui/InlineAlert";
import { MobileNav } from "./MobileNav";
import type { NavigationItem } from "./navigation";

export function TopBar({ navigation }: { navigation: NavigationItem[] }) {
  const logout = useLogout();
  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between border-b border-white/5 bg-[#0b0c0e]/90 px-5 backdrop-blur-xl md:px-8">
      <MobileNav navigation={navigation} />
      <div className="hidden text-sm text-white/50 md:block">Good music, one play at a time.</div>
      <div>
        {logout.isError && (
          <InlineAlert tone="error" className="mb-3 px-2 py-1 text-xs">
            {getErrorMessage(logout.error)}
          </InlineAlert>
        )}
        <Button
          variant="ghost"
          type="button"
          loading={logout.isPending}
          loadingText="Signing out…"
          onClick={() => {
            if (window.confirm("Are you sure you want to sign out?")) {
              logout.mutate();
            }
          }}
          className="w-full"
        >
          Sign out
        </Button>
      </div>
    </header>
  );
}

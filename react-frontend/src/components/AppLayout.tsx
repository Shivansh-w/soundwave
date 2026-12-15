import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { AudioPlayer } from "./AudioPlayer";
import { Sidebar } from "./layout/Sidebar";
import { TopBar } from "./layout/TopBar";
import { getNavigationForRole } from "./layout/navigation";

export default function AppLayout() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  const navigation = getNavigationForRole(user.role);

  return (
    <div className="min-h-screen bg-[#0b0c0e] pb-28 text-white">
      <Sidebar user={user} navigation={navigation} />

      <main className="min-h-screen md:ml-64">
        <TopBar navigation={navigation} />
        <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-8">
          <Outlet />
        </div>
      </main>
      <AudioPlayer />
    </div>
  );
}

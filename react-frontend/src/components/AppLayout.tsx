import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { AudioPlayer } from "./AudioPlayer";
import { Sidebar } from "./layout/Sidebar";
import { TopBar } from "./layout/TopBar";
import { getNavigationForRole } from "./layout/navigation";
import { useState } from "react";
import { AiDjChat } from "./ai/AiDjChat";

export default function AppLayout() {
  const user = useAuthStore((state) => state.user);
  const [isDjOpen, setIsDjOpen] = useState(false);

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
      <div
        className={
          isDjOpen
            ? "fixed inset-x-3 bottom-36 z-50 sm:inset-x-auto sm:bottom-40 sm:right-6 sm:w-96 shadow-2xl"
            : "hidden"
        }
      >
        <AiDjChat />
      </div>
      <button
        type="button"
        onClick={() => setIsDjOpen((prev) => !prev)}
        className="fixed bottom-24 right-6 z-40 px-4 py-2.5 rounded-full bg-emerald-500 text-black font-semibold text-sm shadow-lg hover:bg-emerald-400 transition"
      >
        {isDjOpen ? "Close DJ" : "Ask AI DJ"}
      </button>
      <AudioPlayer />
    </div>
  );
}

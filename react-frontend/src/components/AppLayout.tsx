import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "../stores/authStore";
import { AudioPlayer } from "./AudioPlayer";
import { Sidebar } from "./layout/Sidebar";
import { TopBar } from "./layout/TopBar";
import { getNavigationForRole } from "./layout/navigation";
import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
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
            ? "fixed inset-x-3 bottom-36 z-50 sm:inset-x-auto sm:bottom-40 sm:right-4 sm:w-96 shadow-2xl"
            : "hidden"
        }
      >
        <AiDjChat />
      </div>
      <button
        type="button"
        aria-label={isDjOpen ? "Close AI DJ chat" : "Open AI DJ chat"}
        aria-expanded={isDjOpen}
        onClick={() => setIsDjOpen((prev) => !prev)}
        className="fixed bottom-24 right-4 z-40 grid size-12 place-items-center rounded-full bg-emerald-500 text-black shadow-lg hover:bg-emerald-400 transition"
      >
        {isDjOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-6" aria-hidden="true" />
        )}
      </button>
      <AudioPlayer />
    </div>
  );
}

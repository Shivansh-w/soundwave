import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { useSessionBootstrap } from "./hooks/useSessionBootstrap";

const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const AppLayout = lazy(() => import("./components/AppLayout"));
const HomePage = lazy(() => import("./pages/HomePage"));
const AlbumPage = lazy(() => import("./pages/AlbumPage"));
const AlbumsPage = lazy(() => import("./pages/AlbumsPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const UploadTrackPage = lazy(() => import("./pages/UploadTrackPage"));

function RouteFallback() {
  return <p className="py-12 text-sm text-white/50">Loading…</p>;
}

function lazyRoute(element: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  { path: "/login", element: lazyRoute(<AuthPage mode="login" />) },
  { path: "/register", element: lazyRoute(<AuthPage mode="register" />) },
  {
    path: "/",
    element: lazyRoute(<AppLayout />),
    children: [
      { index: true, element: lazyRoute(<HomePage />) },
      { path: "albums", element: lazyRoute(<AlbumsPage />) },
      { path: "album/:albumId", element: lazyRoute(<AlbumPage />) },
      {
        path: "upload",
        element: lazyRoute(
          <ProtectedRoute roles={["artist"]}>
            {lazyRoute(<UploadTrackPage />)}
          </ProtectedRoute>,
        ),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  // Verify cookie-backed session via GET /api/auth/me on boot; only blocks when
  // localStorage has no cached user so valid cookie sessions can restore first.
  const isBootstrapping = useSessionBootstrap();

  if (isBootstrapping) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#0b0c0e] text-sm text-white/50">
        Loading…
      </main>
    );
  }

  return <RouterProvider router={router} />;
}

import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";

const AlbumPage = lazy(() => import("./pages/AlbumPage").then((module) => ({ default: module.AlbumPage })));
const AlbumsPage = lazy(() => import("./pages/AlbumsPage").then((module) => ({ default: module.AlbumsPage })));
const AuthPage = lazy(() => import("./pages/AuthPage").then((module) => ({ default: module.AuthPage })));
const UploadTrackPage = lazy(() => import("./pages/UploadTrackPage").then((module) => ({ default: module.UploadTrackPage })));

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
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "albums", element: lazyRoute(<AlbumsPage />) },
      { path: "album/:albumId", element: lazyRoute(<AlbumPage />) },
      {
        path: "upload",
        element: (
          <ProtectedRoute roles={["artist"]}>
            {lazyRoute(<UploadTrackPage />)}
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { registerUnauthorizedHandler } from "./api";
import { useAuthStore } from "./stores/authStore";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Missing root element");
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Do not waste a delayed retry on terminal auth/permission/missing-resource errors
      // (401s have already attempted token refresh inside api.ts's interceptor).
      retry: (failureCount, error) => {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          if (status === 401 || status === 403 || status === 404) {
            return false;
          }
        }
        return failureCount < 1;
      },
      staleTime: 30_000,
    },
  },
});

// When refresh fails or a retried request remains unauthorized, wipe both
// persisted user state and cached React Query responses.
registerUnauthorizedHandler(() => {
  useAuthStore.getState().clearUser();
  queryClient.clear();
});

createRoot(rootElement).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
);

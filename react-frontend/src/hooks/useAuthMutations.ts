import { googleLogout } from "@react-oauth/google";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { authApi } from "../api";
import { useAuthStore } from "../stores/authStore";

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      setUser(response.user);
      navigate("/", { replace: true });
    },
  });
}

export function useRegister() {
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (response) => {
      setUser(response.user);
      navigate("/", { replace: true });
    },
  });
}

export function useGoogleAuth() {
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.googleAuth,
    onSuccess: (response) => {
      if (response.status === "AUTHENTICATED") {
        setUser(response.user);
        navigate("/", { replace: true });
      }
    },
  });
}

export function useCompleteGoogleSignup() {
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.completeGoogleSignup,
    onSuccess: (response) => {
      setUser(response.user);
      navigate("/", { replace: true });
    },
  });
}

export function useLogout() {
  const clearUser = useAuthStore((state) => state.clearUser);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      googleLogout();
      clearUser();
      // Drop cached API responses so signing in as another user never flashes stale data.
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });
}

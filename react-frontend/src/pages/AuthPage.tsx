import { Music2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import { getErrorMessage } from "../api";
import { useLogin, useRegister } from "../hooks/useAuthMutations";
import { useAuthStore } from "../stores/authStore";
import type { UserRole } from "../types";
import { GoogleAuthSection } from "../components/auth/GoogleAuthSection";
import { Button } from "../components/ui/Button";
import { InlineAlert } from "../components/ui/InlineAlert";
import { SelectField } from "../components/ui/SelectField";
import { TextField } from "../components/ui/TextField";

interface AuthPageProps {
  mode: "login" | "register";
}

let hasShownDemoAlert = false;

export default function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const user = useAuthStore((state) => state.user);
  const login = useLogin();
  const register = useRegister();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [googleSetupMode, setGoogleSetupMode] = useState<
    "login" | "register" | null
  >(null);
  const isGoogleSetup = googleSetupMode === mode;

  useEffect(() => {
    if (isRegister || user || hasShownDemoAlert) return;
    hasShownDemoAlert = true;
    window.alert(
      "Demo credentials (username / password):\nUser: test / test\nArtist: test2 / test2\nNote: Hosted on Render's free tier, if the server was asleep, the first sign-in may take ~30-45 seconds to wake up.\nThanks for your patience!",
    );
  }, [isRegister, user]);

  if (user) return <Navigate to="/" replace />;

  const activeMutation = isRegister ? register : login;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isRegister) {
      register.mutate({
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      });
      return;
    }
    const normalizedIdentifier = identifier.trim();
    if (normalizedIdentifier.includes("@")) {
      login.mutate({ email: normalizedIdentifier, password });
    } else {
      login.mutate({ username: normalizedIdentifier, password });
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#080a09] px-5 py-10 text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
      <section className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#141615] p-7 shadow-2xl shadow-black/30 sm:p-10">
        <Link
          to="/login"
          className="flex justify-center gap-2 text-lg font-black"
        >
          <span className="grid size-7 place-items-center rounded-full bg-[#1ed760] text-black">
            <Music2 className="size-4" aria-hidden="true" />
          </span>
          soundwave
        </Link>
        {!isGoogleSetup && (
          <>
            <h1 className="mt-8 text-center text-3xl font-bold tracking-tight">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-center text-sm text-white/50">
              {isRegister
                ? "Join in and find your next favorite."
                : "Sign in to pick up where you left off."}
            </p>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              {isRegister ? (
                <>
                  <TextField
                    label="Username"
                    name="username"
                    value={username}
                    onChange={(event) => setUsername(event.currentTarget.value)}
                    autoComplete="username"
                    required
                  />
                  <TextField
                    label="Email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.currentTarget.value)}
                    autoComplete="email"
                    required
                  />
                  <SelectField
                    label="Account type"
                    value={role}
                    onChange={(event) =>
                      setRole(
                        event.currentTarget.value === "artist"
                          ? "artist"
                          : "user",
                      )
                    }
                  >
                    <option value="user">Listener</option>
                    <option value="artist">Artist</option>
                  </SelectField>
                </>
              ) : (
                <TextField
                  label="Email or username"
                  name="identifier"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.currentTarget.value)}
                  autoComplete="username"
                  required
                />
              )}
              <TextField
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
              />
              {activeMutation.isError && (
                <InlineAlert tone="error">
                  {getErrorMessage(activeMutation.error)}
                </InlineAlert>
              )}
              <Button
                type="submit"
                loading={activeMutation.isPending}
                loadingText="Please wait…"
                className="w-full py-3"
              >
                {isRegister ? "Create account" : "Sign in"}
              </Button>
            </form>
          </>
        )}

        <GoogleAuthSection
          key={mode}
          mode={mode}
          onSetupChange={(isSettingUp) =>
            setGoogleSetupMode(isSettingUp ? mode : null)
          }
        />

        {!isGoogleSetup && (
          <p className="mt-6 text-center text-sm text-white/50">
            {isRegister ? "Already have an account?" : "New to soundwave?"}{" "}
            <Link
              className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:text-[#1ed760]"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Sign in" : "Create account"}
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}

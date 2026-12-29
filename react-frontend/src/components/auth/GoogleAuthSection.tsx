import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import { getErrorMessage } from "../../api";
import {
  useCompleteGoogleSignup,
  useGoogleAuth,
} from "../../hooks/useAuthMutations";
import type { GoogleNeedsSetupResponse, UserRole } from "../../types";
import { Button } from "../ui/Button";
import { InlineAlert } from "../ui/InlineAlert";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";

interface GoogleAuthSectionProps {
  mode: "login" | "register";
  onSetupChange?: (isSettingUp: boolean) => void;
}

export function GoogleAuthSection({
  mode,
  onSetupChange,
}: GoogleAuthSectionProps) {
  const googleAuth = useGoogleAuth();
  const completeSignup = useCompleteGoogleSignup();

  const [setupData, setSetupData] = useState<GoogleNeedsSetupResponse | null>(
    null,
  );
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [step2Error, setStep2Error] = useState<string | null>(null);

  function resetToStep1(errorMessage: string | null = null) {
    setSetupData(null);
    setUsername("");
    setRole("user");
    setStep2Error(null);
    setStep1Error(errorMessage);
    googleAuth.reset();
    completeSignup.reset();
    onSetupChange?.(false);
  }

  function handleGoogleSuccess(credentialResponse: CredentialResponse) {
    if (googleAuth.isPending) {
      return;
    }

    const credential = credentialResponse.credential;
    if (!credential) {
      setStep1Error("Google did not return a credential. Please try again.");
      return;
    }

    setStep1Error(null);
    googleAuth.mutate(credential, {
      onSuccess: (response) => {
        if (response.status === "NEEDS_SETUP") {
          setSetupData(response);
          setRole("user");
          setStep2Error(null);
          onSetupChange?.(true);
        }
      },
      onError: (error) => {
        setStep1Error(getErrorMessage(error));
      },
    });
  }

  function handleGoogleError() {
    setStep1Error("Google sign-in failed. Please try again.");
  }

  function handleSetupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (completeSignup.isPending) {
      return;
    }

    const normalizedUsername = username.trim().toLowerCase();
    if (!normalizedUsername) {
      setStep2Error("Please enter a username.");
      return;
    }

    setStep2Error(null);
    completeSignup.mutate(
      { username: normalizedUsername, role },
      {
        onError: (error) => {
          const message = getErrorMessage(error);
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            resetToStep1(message);
            return;
          }
          setStep2Error(message);
        },
      },
    );
  }

  if (setupData) {
    return (
      <div className="mt-8">
        <h1 className="text-center text-3xl font-bold tracking-tight">
          Finish setup
        </h1>
        <p className="mt-2 text-center text-sm text-white/50">
          Choose a username and account type to finish creating your account.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSetupSubmit}>
          <TextField
            label="Username"
            name="google-username"
            value={username}
            onChange={(event) => {
              setUsername(event.currentTarget.value);
              if (step2Error) setStep2Error(null);
            }}
            autoComplete="username"
            required
          />
          <SelectField
            label="Account type"
            name="google-role"
            value={role}
            onChange={(event) =>
              setRole(
                event.currentTarget.value === "artist" ? "artist" : "user",
              )
            }
          >
            <option value="user">Listener</option>
            <option value="artist">Artist</option>
          </SelectField>
          {step2Error && <InlineAlert tone="error">{step2Error}</InlineAlert>}
          <Button
            type="submit"
            loading={completeSignup.isPending}
            loadingText="Creating account…"
            className="w-full py-3"
          >
            Complete signup
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={completeSignup.isPending}
            onClick={() => resetToStep1()}
            className="flex w-full items-center justify-center gap-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back / Cancel
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-5 flex items-center gap-3 text-xs uppercase tracking-wider text-white/40">
        <span className="h-px flex-1 bg-white/10" />
        <span>or</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <div
        aria-busy={googleAuth.isPending}
        className={`flex min-w-0 flex-col items-center gap-2.5 ${
          googleAuth.isPending ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          theme="filled_black"
          shape="pill"
          size="large"
          text={mode === "register" ? "signup_with" : "signin_with"}
        />
        {googleAuth.isPending && (
          <p role="status" className="text-xs text-white/55">
            Signing in with Google…
          </p>
        )}
      </div>

      {step1Error && (
        <InlineAlert tone="error" className="mt-4">
          {step1Error}
        </InlineAlert>
      )}
    </div>
  );
}

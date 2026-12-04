import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  loading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

const variants = {
  primary: "rounded-full bg-[#1ed760] px-5 py-2.5 text-sm font-bold text-black hover:bg-[#36e574]",
  secondary: "rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold text-white hover:border-[#1ed760] hover:text-[#1ed760]",
  ghost: "rounded-lg px-3 py-2 text-left text-sm text-white/55 hover:bg-white/5 hover:text-white",
};

export function Button({ variant = "primary", loading, loadingText, children, className = "", disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`${variants[variant]} transition disabled:opacity-50 ${className}`}
    >
      {loading ? loadingText ?? "Please wait…" : children}
    </button>
  );
}

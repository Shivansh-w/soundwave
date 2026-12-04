import type { ReactNode } from "react";

interface InlineAlertProps {
  tone: "error" | "success" | "info";
  children: ReactNode;
  className?: string;
}

export function InlineAlert({ tone, children, className = "" }: InlineAlertProps) {
  const styles = {
    error: "bg-rose-400/10 text-rose-300",
    success: "bg-emerald-400/10 text-emerald-200",
    info: "border border-white/5 bg-white/[0.025] text-white/50",
  };
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg px-4 py-3 text-sm ${styles[tone]} ${className}`}
    >
      {children}
    </p>
  );
}

import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function TextField({ label, error, helperText, className = "", ...props }: TextFieldProps) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        {...props}
        className={`mt-2 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-3 outline-none transition focus:border-[#1ed760] ${className}`}
      />
      {error && <span className="mt-1 block text-xs text-rose-300">{error}</span>}
      {!error && helperText && <span className="mt-1 block text-xs text-white/45">{helperText}</span>}
    </label>
  );
}

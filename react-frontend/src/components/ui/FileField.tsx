import type { InputHTMLAttributes } from "react";

interface FileFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function FileField({ label, className = "", ...props }: FileFieldProps) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        {...props}
        type="file"
        accept="audio/*"
        className={`mt-2 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white/70 file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white ${className}`}
      />
    </label>
  );
}

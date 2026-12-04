import type { SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
}

export function SelectField({ label, className = "", children, ...props }: SelectFieldProps) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select
        {...props}
        className={`mt-2 w-full rounded-lg border border-white/10 bg-[#111312] px-3 py-3 outline-none focus:border-[#1ed760] ${className}`}
      >
        {children}
      </select>
    </label>
  );
}

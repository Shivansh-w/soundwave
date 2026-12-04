import type { InputHTMLAttributes } from "react";

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export function SearchInput({ label = "Search", className = "", ...props }: SearchInputProps) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        {...props}
        type="search"
        className={`w-full rounded-full border border-white/10 bg-black/30 px-5 py-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-[#1ed760]/70 ${className}`}
      />
    </label>
  );
}

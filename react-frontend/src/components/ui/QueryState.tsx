import type { ReactNode } from "react";
import { getErrorMessage } from "../../api";
import { InlineAlert } from "./InlineAlert";

interface QueryStateProps {
  isPending: boolean;
  isError: boolean;
  error: unknown;
  empty: boolean;
  loadingText: string;
  emptyText: string;
  children: ReactNode;
}

export function QueryState({ isPending, isError, error, empty, loadingText, emptyText, children }: QueryStateProps) {
  if (isPending) return <p className="py-8 text-sm text-white/50">{loadingText}</p>;
  if (isError) return <InlineAlert tone="error">Could not load data: {getErrorMessage(error)}</InlineAlert>;
  if (empty) return <InlineAlert tone="info" className="mt-4">{emptyText}</InlineAlert>;
  return <>{children}</>;
}

"use client";

import { useEffect, useRef } from "react";
import type { FormState } from "@/lib/form";

/** After a refused attempt, go to the first thing that needs attention. */
export function useErrorFocus(state: FormState) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[role=alert], [aria-invalid=true]")?.focus();
  }, [state]);
  return form;
}

export function FormMessage({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" tabIndex={-1} className="rounded-kontrol bg-bahaya-muda px-4 py-3 text-bahaya">{children}</p>;
}

"use client";

import { useOptimistic, useState, useTransition } from "react";
import { attempt } from "@/lib/attempt";
import type { ActionResult } from "./schema";

/** Shows a choice right away while the server saves it, and puts the old one back when saving fails. */
export function useCartChange<Shown extends object>(saved: Shown) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [shown, show] = useOptimistic(saved, (current, change: Partial<Shown>) => ({ ...current, ...change }));

  const change = (next: Partial<Shown>, task: () => Promise<ActionResult>) =>
    startTransition(async () => {
      show(next);
      setError((await attempt(task)).error);
    });

  return { shown, change, pending, error };
}

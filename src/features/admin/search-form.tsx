import Form from "next/form";
import { SearchIcon } from "@/components/icons";
import { button } from "@/components/ui/button";

/** Searching keeps the chosen tab and starts again at the first page. */
export function SearchForm({ action, label, q, status }: { action: string; label: string; q: string; status: string }) {
  return (
    <Form action={action} role="search" className="flex max-w-xl min-w-0 items-center gap-2">
      {status && <input type="hidden" name="status" value={status} />}
      <input
        key={q}
        type="search"
        name="q"
        aria-label={label}
        placeholder={label}
        maxLength={100}
        defaultValue={q}
        className="h-12 min-w-0 flex-1 rounded-full border border-garis bg-kapas px-5"
      />
      <button type="submit" className={button.secondary}>
        <SearchIcon /> <span className="max-sm:sr-only">Cari</span>
      </button>
    </Form>
  );
}

export function listHref(path: string, { q = "", status = "", hal = 1 }: { q?: string; status?: string; hal?: number }): string {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (hal > 1) params.set("hal", String(hal));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

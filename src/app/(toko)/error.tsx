"use client";

import { LoadError } from "@/components/load-error";

export default function ShopError(props: React.ComponentProps<typeof LoadError>) {
  return <div className="wadah py-16"><LoadError {...props} /></div>;
}

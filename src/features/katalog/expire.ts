import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";
import { CATALOG_TAG } from "./catalog-data";

/** Longer than building a product page takes. */
const SETTLE_MS = 2000;

/**
 * Call this from every action that changes what the catalog shows. The visitor who made the change sees it at once.
 * The second round is for a page that was being built at that very moment: it read the old rows but is stored
 * after the first round, so without this it would stay wrong until the cache runs out.
 */
export function expireCatalog() {
  updateTag(CATALOG_TAG);
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    revalidateTag(CATALOG_TAG, { expire: 0 });
  });
}

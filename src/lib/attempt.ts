import { unstable_rethrow } from "next/navigation";

export const OFFLINE = "Belum berhasil. Periksa koneksi, lalu coba lagi.";

/** Runs a server action from a button. A lost connection becomes a message instead of the error page. */
export async function attempt(task: () => Promise<{ error: string | null }>): Promise<{ error: string | null }> {
  try {
    return await task();
  } catch (problem) {
    unstable_rethrow(problem); // Lets redirects through.
    return { error: OFFLINE };
  }
}

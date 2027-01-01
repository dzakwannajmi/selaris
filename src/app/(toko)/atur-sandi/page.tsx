import type { Metadata } from "next";
import { Suspense } from "react";
import { NewPasswordForm } from "@/features/akun/password-forms";
import { requireUser } from "@/features/akun/session";

export const metadata: Metadata = { title: "Kata sandi baru" };

export default function NewPasswordPage() {
  return (
    <div className="wadah max-w-md! pt-12">
      <h1 className="mb-8 text-center text-3xl font-medium">Kata sandi baru</h1>
      <Suspense fallback={null}>
        <SignedInOnly />
      </Suspense>
    </div>
  );
}

async function SignedInOnly() {
  await requireUser("/atur-sandi");
  return <NewPasswordForm />;
}

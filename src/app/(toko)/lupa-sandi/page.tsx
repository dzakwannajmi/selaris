import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetRequestForm } from "@/features/akun/password-forms";

export const metadata: Metadata = { title: "Lupa kata sandi" };

export default function ForgotPasswordPage({ searchParams }: PageProps<"/lupa-sandi">) {
  return (
    <div className="wadah max-w-md! pt-12">
      <h1 className="mb-8 text-center text-3xl font-medium">Lupa kata sandi</h1>
      <Suspense fallback={null}>
        <ExpiredLink searchParams={searchParams} />
      </Suspense>
      <ResetRequestForm />
    </div>
  );
}

async function ExpiredLink({ searchParams }: Pick<PageProps<"/lupa-sandi">, "searchParams">) {
  if (!(await searchParams).gagal) return null;
  return (
    <p role="alert" className="mb-5 rounded-kontrol bg-bahaya-muda px-4 py-3 text-bahaya">
      Tautannya sudah tidak berlaku atau dibuka di browser lain. Minta tautan baru.
    </p>
  );
}

import type { Metadata } from "next";
import { AccountForm } from "@/features/akun/account-form";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <div className="wadah max-w-md! pt-12">
      <h1 className="mb-8 text-center text-3xl font-medium">Daftar</h1>
      <AccountForm mode="daftar" />
    </div>
  );
}

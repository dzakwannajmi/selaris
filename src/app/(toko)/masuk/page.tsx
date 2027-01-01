import type { Metadata } from "next";
import { AccountForm } from "@/features/akun/account-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <div className="wadah max-w-md! pt-12">
      <h1 className="mb-8 text-center text-3xl font-medium">Masuk</h1>
      <AccountForm mode="masuk" />
    </div>
  );
}

import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "@/app/admin/_components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main id="glavni-sadrzaj" className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <div className="rounded-3xl bg-paper p-8 shadow-sm ring-1 ring-forest/10">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">YU-GOD administracija</p>
        <h1 className="mt-3 text-4xl">Prijava</h1>
        <p className="mt-3 text-stone">Unesite lozinku da biste uređivali izvedene projekte.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}

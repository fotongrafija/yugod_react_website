import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getProjects } from "@/lib/projects";
import AdminDashboard from "@/app/admin/_components/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const projects = await getProjects();

  return (
    <Suspense fallback={<p className="p-10 text-stone">Učitavanje…</p>}>
      <AdminDashboard projects={projects} />
    </Suspense>
  );
}

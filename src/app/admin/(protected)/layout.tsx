import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <main className="container py-20">
        <h1 className="serif text-5xl">Configuração necessária</h1>
        <p className="mt-4 text-sm text-[#77736b]">
          Configura as variáveis do Supabase em `.env.local` para aceder à administração.
        </p>
      </main>
    );
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("administrator_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError || !profile) redirect("/admin/login?error=1");

  return (
    <>
      <header className="border-b border-black/10">
        <div className="container flex min-h-16 flex-wrap items-center justify-between gap-4 py-3">
          <span className="eyebrow">SHOTSBYCAPONE · ADMIN</span>
          <nav className="flex flex-wrap items-center gap-5">
            <Link href="/admin" className="eyebrow opacity-70 hover:opacity-100">Painel</Link>
            <Link href="/admin/categories" className="eyebrow opacity-70 hover:opacity-100">Categorias</Link>
            <form action={logout}>
              <button type="submit" className="eyebrow opacity-70 hover:opacity-100">
                Terminar sessão
              </button>
            </form>
          </nav>
        </div>
      </header>
      {children}
    </>
  );
}

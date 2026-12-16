import Link from "next/link";
import { connection } from "next/server";
import { updatePassword } from "@/app/admin/actions";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { error } = await searchParams;

  return (
    <main className="container flex min-h-[calc(100vh-76px)] items-center justify-center py-16">
      <section className="w-full max-w-md">
        <p className="eyebrow mb-5">SHOTSBYCAPONE · ADMIN</p>
        <h1 className="serif text-6xl tracking-[-0.04em]">Nova palavra-passe</h1>
        <p className="mt-4 text-sm leading-6 text-[#77736b]">
          Escolhe uma palavra-passe com pelo menos 12 caracteres.
        </p>
        {error ? (
          <p role="alert" className="mt-6 border border-black/15 p-4 text-sm">
            O link pode ter expirado ou os dados são inválidos. Pede novas instruções.
          </p>
        ) : null}
        <form action={updatePassword} className="mt-8 grid gap-6">
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Nova palavra-passe
            <input
              name="password"
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              className="h-12 border-0 border-b border-black/25 bg-transparent text-base outline-none focus:border-black"
            />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Confirmar palavra-passe
            <input
              name="confirmation"
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              className="h-12 border-0 border-b border-black/25 bg-transparent text-base outline-none focus:border-black"
            />
          </label>
          <button type="submit" className="eyebrow w-fit border-b border-black pb-2">
            Atualizar palavra-passe
          </button>
        </form>
        <Link href="/admin/login" className="mt-8 inline-block text-sm underline underline-offset-4">
          Voltar ao início de sessão
        </Link>
      </section>
    </main>
  );
}

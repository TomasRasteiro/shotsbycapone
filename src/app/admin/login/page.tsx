import Link from "next/link";
import { connection } from "next/server";
import { login } from "@/app/admin/actions";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  await connection();
  const { error } = await searchParams;

  return (
    <main className="container flex min-h-[calc(100vh-76px)] items-center justify-center py-16">
      <section className="w-full max-w-md">
        <p className="eyebrow mb-5">SHOTSBYCAPONE · ADMIN</p>
        <h1 className="serif text-6xl tracking-[-0.04em]">Entrar</h1>
        <p className="mt-4 text-sm leading-6 text-[#77736b]">
          Acesso reservado ao administrador do portfólio.
        </p>

        {error ? (
          <p role="alert" className="mt-6 border border-black/15 p-4 text-sm">
            Não foi possível iniciar sessão. Verifica os dados ou tenta novamente mais tarde.
          </p>
        ) : null}

        <form action={login} className="mt-8 grid gap-6">
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="username"
              maxLength={254}
              className="h-12 border-0 border-b border-black/25 bg-transparent text-base outline-none focus:border-black"
            />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Palavra-passe
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              maxLength={128}
              className="h-12 border-0 border-b border-black/25 bg-transparent text-base outline-none focus:border-black"
            />
          </label>
          <button type="submit" className="eyebrow mt-2 w-fit border-b border-black pb-2">
            Iniciar sessão
          </button>
        </form>

        <Link href="/admin/forgot-password" className="mt-8 inline-block text-sm underline underline-offset-4">
          Esqueci-me da palavra-passe
        </Link>
      </section>
    </main>
  );
}

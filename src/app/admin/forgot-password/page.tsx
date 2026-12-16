import Link from "next/link";
import { connection } from "next/server";
import { requestPasswordReset } from "@/app/admin/actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  await connection();
  const { sent } = await searchParams;

  return (
    <main className="container flex min-h-[calc(100vh-76px)] items-center justify-center py-16">
      <section className="w-full max-w-md">
        <p className="eyebrow mb-5">SHOTSBYCAPONE · ADMIN</p>
        <h1 className="serif text-6xl tracking-[-0.04em]">Recuperar acesso</h1>
        {sent ? (
          <p role="status" className="mt-6 border border-black/15 p-4 text-sm leading-6">
            Se existir uma conta autorizada para esse email, receberás instruções para repor a palavra-passe.
          </p>
        ) : (
          <>
            <p className="mt-4 text-sm leading-6 text-[#77736b]">
              Introduz o email da conta de administrador. A resposta não confirma se a conta existe.
            </p>
            <form action={requestPasswordReset} className="mt-8 grid gap-6">
              <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
                Email
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  className="h-12 border-0 border-b border-black/25 bg-transparent text-base outline-none focus:border-black"
                />
              </label>
              <button type="submit" className="eyebrow w-fit border-b border-black pb-2">
                Enviar instruções
              </button>
            </form>
          </>
        )}
        <Link href="/admin/login" className="mt-8 inline-block text-sm underline underline-offset-4">
          Voltar ao início de sessão
        </Link>
      </section>
    </main>
  );
}

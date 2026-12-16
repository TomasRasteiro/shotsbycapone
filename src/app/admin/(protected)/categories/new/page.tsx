import Link from "next/link";
import { connection } from "next/server";
import { createCategory } from "@/app/admin/content-actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default async function NewCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { error } = await searchParams;

  return (
    <main className="container max-w-3xl py-12 md:py-20">
      <Link href="/admin/categories" className="eyebrow mb-8 inline-block opacity-60">
        ← Categorias
      </Link>
      <p className="eyebrow mb-5">Conteúdo</p>
      <h1 className="serif text-6xl tracking-[-0.04em]">Nova categoria</h1>
      {error ? (
        <p role="alert" className="mt-6 border border-red-800/30 p-4 text-sm">
          {error === "cleanup"
            ? "Não foi possível guardar a categoria nem limpar a imagem carregada. Contacta o administrador."
            : "Não foi possível criar a categoria. Verifica os campos e se o slug já está a ser usado."}
        </p>
      ) : null}
      <form action={createCategory} className="mt-10 grid gap-7">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Nome em português
            <input name="namePt" required maxLength={120} className="admin-input" />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Nome em inglês
            <input name="nameEn" required maxLength={120} className="admin-input" />
          </label>
        </div>
        <div className="grid gap-2 text-xs uppercase tracking-[0.12em]">
          <label htmlFor="category-slug">Slug do endereço (ex.: retrato-editorial)</label>
          <input
            id="category-slug"
            name="slug"
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            maxLength={120}
            aria-describedby="category-slug-help"
            className="admin-input"
          />
          <p id="category-slug-help" className="text-[0.7rem] normal-case leading-relaxed opacity-65">
            Usa apenas letras minúsculas sem acentos (a–z), números (0–9) e hífenes simples entre palavras.
            Sem espaços, acentos, underscores, hífen no início ou no fim, nem hífens repetidos.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Descrição em português
            <textarea name="descriptionPt" rows={4} maxLength={1000} className="admin-input resize-y" />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Descrição em inglês
            <textarea name="descriptionEn" rows={4} maxLength={1000} className="admin-input resize-y" />
          </label>
        </div>
        <ImageUploadField name="coverStoragePath" kind="cover" label="Fotografia de capa (obrigatória)" />
        <label className="grid max-w-xs gap-2 text-xs uppercase tracking-[0.12em]">
          Ordem de apresentação
          <input name="displayOrder" type="number" min={0} max={100000} defaultValue={0} className="admin-input" />
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input name="isPublished" type="checkbox" className="h-4 w-4 accent-black" />
          Publicar categoria
        </label>
        <button type="submit" className="eyebrow w-fit border-b border-black pb-2">
          Guardar categoria
        </button>
      </form>
    </main>
  );
}

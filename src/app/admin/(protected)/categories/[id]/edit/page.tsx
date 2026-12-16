import Link from "next/link";
import { notFound } from "next/navigation";
import { updateCategory, deleteCategory } from "@/app/admin/content-actions";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { createSignedImageUrl, requireAdminSupabase } from "@/lib/admin-content";

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; warning?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await requireAdminSupabase();
  const { data: category, error } = await supabase
    .from("categories")
    .select("id,slug,name_pt,name_en,description_pt,description_en,cover_storage_path,display_order,is_published")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error("Não foi possível carregar a categoria.");
  if (!category) notFound();

  const preview = await createSignedImageUrl(supabase, category.cover_storage_path);

  return (
    <main className="container max-w-3xl py-12 md:py-20">
      <Link href={`/admin/categories/${id}`} className="eyebrow mb-8 inline-block opacity-60">
        ← {category.name_pt}
      </Link>
      <p className="eyebrow mb-5">Conteúdo</p>
      <h1 className="serif text-6xl tracking-[-0.04em]">Editar categoria</h1>
      {query.error || query.warning ? (
        <p role="alert" className="mt-6 border border-red-800/30 p-4 text-sm">
          {query.warning ? "Alteração guardada, mas não foi possível limpar uma imagem antiga." : "Não foi possível guardar as alterações."}
        </p>
      ) : null}
      <form action={updateCategory} className="mt-10 grid gap-7">
        <input type="hidden" name="id" value={id} />
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Nome em português
            <input name="namePt" required maxLength={120} defaultValue={category.name_pt} className="admin-input" />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Nome em inglês
            <input name="nameEn" required maxLength={120} defaultValue={category.name_en} className="admin-input" />
          </label>
        </div>
        <div className="grid gap-2 text-xs uppercase tracking-[0.12em]">
          <label htmlFor="category-slug">Slug (ex.: retrato-editorial)</label>
          <input
            id="category-slug"
            name="slug"
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            maxLength={120}
            defaultValue={category.slug}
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
            <textarea name="descriptionPt" rows={4} maxLength={1000} defaultValue={category.description_pt ?? ""} className="admin-input resize-y" />
          </label>
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Descrição em inglês
            <textarea name="descriptionEn" rows={4} maxLength={1000} defaultValue={category.description_en ?? ""} className="admin-input resize-y" />
          </label>
        </div>
        <ImageUploadField
          name="coverStoragePath"
          kind="cover"
          initialPath={category.cover_storage_path}
          initialPreviewUrl={preview.url}
          initialPreviewError={preview.error}
          label="Substituir fotografia de capa (opcional)"
        />
        <label className="grid max-w-xs gap-2 text-xs uppercase tracking-[0.12em]">
          Ordem de apresentação
          <input name="displayOrder" type="number" min={0} max={100000} defaultValue={category.display_order} className="admin-input" />
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input name="isPublished" type="checkbox" defaultChecked={category.is_published} className="h-4 w-4 accent-black" />
          Categoria publicada
        </label>
        <div className="flex flex-wrap items-center gap-8">
          <button type="submit" className="eyebrow border-b border-black pb-2">
            Guardar alterações
          </button>
        </div>
      </form>
      <form action={deleteCategory} className="mt-8">
        <input type="hidden" name="id" value={id} />
        <ConfirmSubmitButton confirmation={`Eliminar a categoria "${category.name_pt}" e todas as fotografias? Esta ação não pode ser desfeita.`}>
          Eliminar categoria
        </ConfirmSubmitButton>
      </form>
    </main>
  );
}

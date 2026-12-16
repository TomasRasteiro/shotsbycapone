import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createPhotographs,
  deletePhotograph,
} from "@/app/admin/content-actions";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { ImagePreviewFallback } from "@/components/admin/ImagePreviewFallback";
import {
  createSignedImageUrls,
  requireAdminSupabase,
} from "@/lib/admin-content";

type CategoryDetailProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function CategoryDetailPage({
  params,
  searchParams,
}: CategoryDetailProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await requireAdminSupabase();
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = 48;
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id,slug,name_pt,name_en,is_published")
    .eq("id", id)
    .maybeSingle();

  if (categoryError) throw new Error("Não foi possível carregar a categoria.");
  if (!category) notFound();

  const [
    { data: photos, error: photosError, count: photoCount },
    { data: categories, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("photographs")
      .select("id,title_pt,title_en,storage_path,display_order,is_published,show_on_homepage,created_at", { count: "exact" })
      .eq("category_id", id)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true })
      .range((page - 1) * pageSize, page * pageSize - 1),
    supabase
      .from("categories")
      .select("id,name_pt")
      .order("display_order", { ascending: true }),
  ]);

  if (photosError || categoriesError) {
    throw new Error("Não foi possível carregar o conteúdo da categoria.");
  }

  const pageCount = Math.max(1, Math.ceil((photoCount ?? 0) / pageSize));
  const previews = await createSignedImageUrls(
    supabase,
    (photos ?? []).map((photo) => photo.storage_path),
  );

  return (
    <main className="container py-12 md:py-20">
      <Link href="/admin/categories" className="eyebrow mb-8 inline-block opacity-60">
        ← Categorias
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-black/15 pb-8">
        <div>
          <p className="eyebrow mb-5">Categoria · {category.is_published ? "Publicada" : "Rascunho"}</p>
          <h1 className="serif text-6xl tracking-[-0.04em]">{category.name_pt}</h1>
          <p className="mt-2 text-sm text-[#77736b]">{category.name_en}</p>
        </div>
        <Link href={`/admin/categories/${id}/edit`} className="eyebrow border-b border-black pb-2">
          Editar categoria
        </Link>
      </header>

      {query.photosCreated || query.photoSaved || query.photoDeleted ? (
        <p role="status" className="mt-6 border border-black/15 p-4 text-sm">
          {query.photosCreated
            ? `${query.photosCreated} fotografia(s) guardada(s).`
            : query.photoDeleted
              ? "Fotografia eliminada."
              : "Fotografia atualizada."}
        </p>
      ) : null}
      {query.warning || query.error ? (
        <p role="alert" className="mt-6 border border-red-800/30 p-4 text-sm">
          {query.warning
            ? "A alteração foi guardada, mas alguns ficheiros antigos não puderam ser removidos."
            : "Não foi possível concluir a operação. Confirma os dados e tenta novamente."}
        </p>
      ) : null}

      <section className="mt-12 border-b border-black/15 pb-12">
        <p className="eyebrow mb-6">Adicionar fotografias</p>
        <form action={createPhotographs} className="grid gap-6">
          <label className="grid max-w-md gap-2 text-xs uppercase tracking-[0.12em]">
            Categoria de destino
            <select name="categoryId" defaultValue={id} className="admin-input">
              {categories?.map((item) => (
                <option key={item.id} value={item.id}>{item.name_pt}</option>
              ))}
            </select>
          </label>
          <ImageUploadField
            name="storagePath"
            kind="photo"
            multiple
            label="Seleciona uma ou várias imagens (máximo 20 MB cada)"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Título em português (opcional)
              <input name="titlePt" maxLength={160} className="admin-input" />
            </label>
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Título em inglês (opcional)
              <input name="titleEn" maxLength={160} className="admin-input" />
            </label>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Descrição em português
              <textarea name="descriptionPt" rows={3} maxLength={2000} className="admin-input resize-y" />
            </label>
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Descrição em inglês
              <textarea name="descriptionEn" rows={3} maxLength={2000} className="admin-input resize-y" />
            </label>
          </div>
          <label className="grid max-w-xs gap-2 text-xs uppercase tracking-[0.12em]">
            Ordem inicial
            <input name="displayOrder" type="number" min={0} max={100000} defaultValue={0} className="admin-input" />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input name="isPublished" type="checkbox" className="h-4 w-4 accent-black" />
            Publicar fotografias após guardar
          </label>
          <button type="submit" className="eyebrow w-fit border-b border-black pb-2">
            Guardar fotografias
          </button>
        </form>
      </section>

      <section className="pt-10">
        <div className="mb-6 flex items-end justify-between border-b border-black/15 pb-4">
          <h2 className="eyebrow">Fotografias ({photoCount ?? 0})</h2>
        </div>
        {photos?.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo, index) => (
              <article key={photo.id} className="border border-black/10 p-2">
                <Link href={`/admin/photos/${photo.id}`} className="block">
                  <div className="image-frame relative aspect-[4/5]">
                    {previews[index].url ? (
                      <Image
                        src={previews[index].url}
                        alt={photo.title_pt || "Fotografia"}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <ImagePreviewFallback preview={previews[index]} />
                    )}
                  </div>
                  <p className="mt-3 truncate text-sm">{photo.title_pt || photo.title_en || "Sem título"}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#77736b]">
                    {photo.is_published ? "Publicada" : "Rascunho"} · Ordem {photo.display_order}
                    {photo.show_on_homepage ? " · Página inicial" : ""}
                  </p>
                </Link>
                <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3">
                  <Link href={`/admin/photos/${photo.id}`} className="eyebrow text-[10px]">Editar</Link>
                  <form action={deletePhotograph}>
                    <input type="hidden" name="id" value={photo.id} />
                    <ConfirmSubmitButton confirmation="Eliminar esta fotografia? A ação não pode ser desfeita.">
                      Eliminar fotografia
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="py-8 text-sm text-[#77736b]">Esta categoria ainda não tem fotografias.</p>
        )}
        {pageCount > 1 ? (
          <nav className="mt-10 flex items-center justify-between border-t border-black/15 pt-5" aria-label="Paginação das fotografias">
            {page > 1 ? (
              <Link href={`/admin/categories/${id}?page=${page - 1}`} className="eyebrow">← Anterior</Link>
            ) : <span />}
            <span className="text-xs text-[#77736b]">Página {page} de {pageCount}</span>
            {page < pageCount ? (
              <Link href={`/admin/categories/${id}?page=${page + 1}`} className="eyebrow">Seguinte →</Link>
            ) : <span />}
          </nav>
        ) : null}
      </section>
    </main>
  );
}

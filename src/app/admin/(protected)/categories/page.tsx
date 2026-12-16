import Image from "next/image";
import Link from "next/link";
import { deleteCategory } from "@/app/admin/content-actions";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { ImagePreviewFallback } from "@/components/admin/ImagePreviewFallback";
import { createSignedImageUrls, requireAdminSupabase } from "@/lib/admin-content";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const query = await searchParams;
  const supabase = await requireAdminSupabase();
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = 24;
  const { data: categories, error, count } = await supabase
    .from("categories")
    .select("id,slug,name_pt,name_en,cover_storage_path,display_order,is_published,created_at", { count: "exact" })
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) throw new Error("Não foi possível carregar as categorias.");

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));
  const previews = await createSignedImageUrls(
    supabase,
    (categories ?? []).map((category) => category.cover_storage_path),
  );

  return (
    <main className="container py-12 md:py-20">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-black/15 pb-8">
        <div>
          <p className="eyebrow mb-5">Conteúdo</p>
          <h1 className="serif text-6xl tracking-[-0.04em]">Categorias</h1>
        </div>
        <Link href="/admin/categories/new" className="eyebrow border-b border-black pb-2">
          Nova categoria +
        </Link>
      </header>

      {query.created || query.deleted ? (
        <p role="status" className="mt-6 border border-black/15 p-4 text-sm">
          {query.created ? "Categoria criada." : "Categoria eliminada."}
        </p>
      ) : null}
      {query.error || query.warning ? (
        <p role="alert" className="mt-6 border border-red-800/30 p-4 text-sm">
          {query.warning
            ? "O conteúdo foi removido, mas alguns ficheiros de imagem não puderam ser eliminados."
            : "Não foi possível concluir a operação. Confirma os dados e tenta novamente."}
        </p>
      ) : null}

      {categories?.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <article key={category.id} className="border border-black/15 p-3">
              <Link href={`/admin/categories/${category.id}`} className="group block">
                <div className="image-frame relative aspect-[4/3]">
                  {previews[index].url ? (
                    <Image
                      src={previews[index].url}
                      alt={category.name_pt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <ImagePreviewFallback preview={previews[index]} />
                  )}
                </div>
                <div className="flex items-start justify-between gap-3 px-1 pt-4">
                  <div>
                    <h2 className="serif text-3xl">{category.name_pt}</h2>
                    <p className="mt-1 text-xs text-[#77736b]">{category.name_en}</p>
                  </div>
                  <span className="eyebrow mt-2 text-[9px]">
                    {category.is_published ? "Publicado" : "Rascunho"}
                  </span>
                </div>
                <p className="px-1 pb-2 pt-3 text-xs text-[#77736b]">
                  Ordem {category.display_order}
                </p>
              </Link>
              <div className="flex items-center justify-between border-t border-black/10 px-1 pt-3">
                <Link href={`/admin/categories/${category.id}`} className="eyebrow">
                  Editar
                </Link>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={category.id} />
                  <ConfirmSubmitButton confirmation={`Eliminar a categoria "${category.name_pt}" e todas as fotografias? Esta ação não pode ser desfeita.`}>
                    Eliminar
                  </ConfirmSubmitButton>
                </form>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-12 text-sm text-[#77736b]">
          Ainda não há categorias. Cria a primeira para organizar as fotografias.
        </p>
      )}

      {pageCount > 1 ? (
        <nav className="mt-10 flex items-center justify-between border-t border-black/15 pt-5" aria-label="Paginação das categorias">
          {page > 1 ? (
            <Link href={`/admin/categories?page=${page - 1}`} className="eyebrow">← Anterior</Link>
          ) : <span />}
          <span className="text-xs text-[#77736b]">Página {page} de {pageCount}</span>
          {page < pageCount ? (
            <Link href={`/admin/categories?page=${page + 1}`} className="eyebrow">Seguinte →</Link>
          ) : <span />}
        </nav>
      ) : null}
    </main>
  );
}

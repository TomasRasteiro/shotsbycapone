import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deletePhotograph,
  updatePhotograph,
} from "@/app/admin/content-actions";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { ImagePreviewFallback } from "@/components/admin/ImagePreviewFallback";
import {
  createSignedImageUrl,
  requireAdminSupabase,
} from "@/lib/admin-content";

export default async function EditPhotographPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; warning?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await requireAdminSupabase();
  const [
    { data: photo, error: photoError },
    { data: categories, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("photographs")
      .select("id,category_id,title_pt,title_en,description_pt,description_en,image_url,storage_path,display_order,is_published,show_on_homepage")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("categories")
      .select("id,name_pt")
      .order("display_order", { ascending: true }),
  ]);

  if (photoError || categoriesError) {
    throw new Error("Não foi possível carregar a fotografia.");
  }
  if (!photo) notFound();

  const preview = await createSignedImageUrl(supabase, photo.storage_path);
  const categoryName =
    categories?.find((category) => category.id === photo.category_id)?.name_pt ??
    "Categoria";

  return (
    <main className="container max-w-4xl py-12 md:py-20">
      <Link href={`/admin/categories/${photo.category_id}`} className="eyebrow mb-8 inline-block opacity-60">
        ← {categoryName}
      </Link>
      <p className="eyebrow mb-5">Fotografia</p>
      <h1 className="serif text-6xl tracking-[-0.04em]">Editar fotografia</h1>
      {query.error || query.warning ? (
        <p role="alert" className="mt-6 border border-red-800/30 p-4 text-sm">
          {query.warning
            ? "A alteração foi guardada, mas não foi possível limpar o ficheiro antigo."
            : "Não foi possível guardar as alterações."}
        </p>
      ) : null}

      <div className="mt-8 grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
        <div className="image-frame relative aspect-[4/5] max-h-[600px]">
          {preview.url ? (
            <Image
              src={preview.url}
              alt={photo.title_pt || "Fotografia"}
              fill
              sizes="(max-width: 768px) 100vw, 35vw"
              className="object-cover"
              unoptimized
            />
          ) : (
            <ImagePreviewFallback preview={preview} />
          )}
        </div>
        <form action={updatePhotograph} className="grid content-start gap-6">
          <input type="hidden" name="id" value={photo.id} />
          <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
            Categoria
            <select name="categoryId" defaultValue={photo.category_id} className="admin-input">
              {categories?.map((category) => (
                <option key={category.id} value={category.id}>{category.name_pt}</option>
              ))}
            </select>
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Título em português
              <input name="titlePt" maxLength={160} defaultValue={photo.title_pt ?? ""} className="admin-input" />
            </label>
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Título em inglês
              <input name="titleEn" maxLength={160} defaultValue={photo.title_en ?? ""} className="admin-input" />
            </label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Descrição em português
              <textarea name="descriptionPt" rows={4} maxLength={2000} defaultValue={photo.description_pt ?? ""} className="admin-input resize-y" />
            </label>
            <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
              Descrição em inglês
              <textarea name="descriptionEn" rows={4} maxLength={2000} defaultValue={photo.description_en ?? ""} className="admin-input resize-y" />
            </label>
          </div>
          <ImageUploadField
            name="storagePath"
            kind="photo"
            initialPath={photo.storage_path}
            initialPreviewUrl={preview.url}
            label="Substituir fotografia (opcional)"
          />
          <label className="grid max-w-xs gap-2 text-xs uppercase tracking-[0.12em]">
            Ordem
            <input name="displayOrder" type="number" min={0} max={100000} defaultValue={photo.display_order} className="admin-input" />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input name="isPublished" type="checkbox" defaultChecked={photo.is_published} className="h-4 w-4 accent-black" />
            Fotografia publicada
          </label>
          <div className="grid gap-2">
            <label className="flex items-center gap-3 text-sm">
              <input
                name="showOnHomepage"
                type="checkbox"
                defaultChecked={photo.show_on_homepage}
                className="h-4 w-4 accent-black"
              />
              Mostrar na página inicial
            </label>
            <p className="text-xs leading-5 text-[#77736b]">
              Só aparece no slideshow quando a fotografia e a categoria estão publicadas.
            </p>
          </div>
          <button type="submit" className="eyebrow w-fit border-b border-black pb-2">
            Guardar alterações
          </button>
        </form>
      </div>

      <form action={deletePhotograph} className="mt-10 border-t border-black/15 pt-6">
        <input type="hidden" name="id" value={photo.id} />
        <ConfirmSubmitButton confirmation="Eliminar esta fotografia permanentemente?">
          Eliminar fotografia
        </ConfirmSubmitButton>
      </form>
    </main>
  );
}

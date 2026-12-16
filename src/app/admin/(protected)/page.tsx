import Image from "next/image";
import Link from "next/link";
import { ImagePreviewFallback } from "@/components/admin/ImagePreviewFallback";
import { createSignedImageUrls, requireAdminSupabase } from "@/lib/admin-content";

export default async function AdminDashboardPage() {
  const supabase = await requireAdminSupabase();
  const [
    { count: categoryCount, error: categoryCountError },
    { count: photographCount, error: photographCountError },
    { data: recentPhotographs, error: recentError },
  ] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("photographs").select("id", { count: "exact", head: true }),
    supabase
      .from("photographs")
      .select("id,category_id,title_pt,image_url,storage_path,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (categoryCountError || photographCountError || recentError) {
    throw new Error("Não foi possível carregar o painel de administração.");
  }

  const previews = await createSignedImageUrls(
    supabase,
    (recentPhotographs ?? []).map((photo) => photo.storage_path),
  );

  return (
    <main className="container py-12 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-5">Administração</p>
          <h1 className="serif text-6xl tracking-[-0.04em]">Bem-vindo.</h1>
        </div>
        <Link href="/admin/categories/new" className="eyebrow border-b border-black pb-2">
          Criar categoria +
        </Link>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/categories" className="border border-black/15 p-6 transition-colors hover:bg-white/50">
          <p className="eyebrow text-[#77736b]">Categorias</p>
          <p className="serif mt-3 text-5xl">{categoryCount ?? 0}</p>
          <span className="mt-4 inline-block text-xs underline underline-offset-4">Gerir categorias</span>
        </Link>
        <Link href="/admin/categories" className="border border-black/15 p-6 transition-colors hover:bg-white/50">
          <p className="eyebrow text-[#77736b]">Fotografias</p>
          <p className="serif mt-3 text-5xl">{photographCount ?? 0}</p>
          <span className="mt-4 inline-block text-xs underline underline-offset-4">Gerir fotografias</span>
        </Link>
      </div>

      <section className="mt-14">
        <div className="mb-5 flex items-center justify-between border-b border-black/15 pb-4">
          <h2 className="eyebrow">Carregamentos recentes</h2>
        </div>
        {recentPhotographs?.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {recentPhotographs.map((photo, index) => (
              <Link key={photo.id} href={`/admin/photos/${photo.id}`} className="group">
                <div className="image-frame relative aspect-[4/5]">
                  {previews[index].url ? (
                    <Image
                      src={previews[index].url}
                      alt={photo.title_pt ?? "Fotografia"}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <ImagePreviewFallback preview={previews[index]} />
                  )}
                </div>
                <p className="mt-2 truncate text-xs">{photo.title_pt || "Sem título"}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#77736b]">
                  {new Date(photo.created_at).toLocaleDateString("pt-PT")}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#77736b]">Ainda não existem fotografias carregadas.</p>
        )}
      </section>
    </main>
  );
}

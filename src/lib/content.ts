import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createSignedImageUrlsWithFallback,
  summarizeStorageError,
} from "@/lib/storage-images";
import type { Category, Photograph } from "@/types/content";

type CategoryRow = {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string;
  description_pt: string | null;
  description_en: string | null;
  cover_image_url: string | null;
  cover_storage_path: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type PhotographRow = {
  id: string;
  category_id: string;
  title_pt: string | null;
  title_en: string | null;
  description_pt: string | null;
  description_en: string | null;
  image_url: string;
  storage_path: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

async function createPublishedImageUrls(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  paths: Array<string | null>,
) {
  const requestedPaths = [...new Set(paths.filter((path): path is string => Boolean(path)))];
  if (!requestedPaths.length) return paths.map(() => null);

  const { results, batchError } = await createSignedImageUrlsWithFallback(
    supabase,
    requestedPaths,
    60 * 60,
  );
  if (batchError) {
    console.warn("[published-image-signing] Batch signing failed; individual fallback attempted", {
      bucket: "photography",
      pathCount: requestedPaths.length,
      ...summarizeStorageError(batchError),
    });
  }

  for (const path of requestedPaths) {
    const result = results.get(path);
    if (!result?.url) {
      console.error("[published-image-signing] Unable to sign published image", {
        bucket: "photography",
        path: /^(?:covers|gallery)\/[A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/.test(path)
          ? path
          : "[redacted invalid storage path]",
        ...summarizeStorageError(result?.error ?? "Storage returned no signed URL."),
      });
    }
  }

  return paths.map((path) => (path ? results.get(path)?.url ?? null : null));
}

function mapCategory(row: CategoryRow, coverImageUrl: string | null): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: { pt: row.name_pt, en: row.name_en },
    description: row.description_pt || row.description_en
      ? { pt: row.description_pt ?? "", en: row.description_en ?? "" }
      : null,
    coverImageUrl,
    coverStoragePath: row.cover_storage_path,
    displayOrder: row.display_order,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPublishedCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("id,slug,name_pt,name_en,description_pt,description_en,cover_image_url,cover_storage_path,display_order,is_published,created_at,updated_at")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw new Error("Unable to load published categories.");

  const rows = (data ?? []) as CategoryRow[];
  const coverUrls = await createPublishedImageUrls(
    supabase,
    rows.map((row) => row.cover_storage_path),
  );
  return rows.map((row, index) => mapCategory(row, coverUrls[index]));
}

export async function getPublishedCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("categories")
    .select("id,slug,name_pt,name_en,description_pt,description_en,cover_image_url,cover_storage_path,display_order,is_published,created_at,updated_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw new Error("Unable to load the published category.");
  if (!data) return null;

  const row = data as CategoryRow;
  const [coverImageUrl] = await createPublishedImageUrls(supabase, [row.cover_storage_path]);
  return mapCategory(row, coverImageUrl);
}

export async function getPublishedPhotographs(categoryId?: string): Promise<Photograph[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("photographs")
    .select("id,category_id,title_pt,title_en,description_pt,description_en,image_url,storage_path,display_order,is_published,created_at,updated_at")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (categoryId) query = query.eq("category_id", categoryId);

  const { data, error } = await query;
  if (error) throw new Error("Unable to load published photographs.");

  const rows = (data ?? []) as PhotographRow[];
  return mapPublishedPhotographs(supabase, rows);
}

export async function getPublishedHomepagePhotographs(
  publishedCategoryIds: string[],
): Promise<Photograph[]> {
  if (!publishedCategoryIds.length) return [];

  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("photographs")
    .select("id,category_id,title_pt,title_en,description_pt,description_en,image_url,storage_path,display_order,is_published,created_at,updated_at")
    .eq("show_on_homepage", true)
    .eq("is_published", true)
    .in("category_id", publishedCategoryIds)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw new Error("Unable to load published homepage photographs.");

  const rows = (data ?? []) as PhotographRow[];
  return mapPublishedPhotographs(supabase, rows);
}

async function mapPublishedPhotographs(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  rows: PhotographRow[],
): Promise<Photograph[]> {
  const imageUrls = await createPublishedImageUrls(
    supabase,
    rows.map((row) => row.storage_path),
  );
  return rows.flatMap((row, index) => {
    const imageUrl = imageUrls[index];
    if (!imageUrl) return [];
    return [{
      id: row.id,
      categoryId: row.category_id,
      title: row.title_pt || row.title_en
        ? { pt: row.title_pt ?? "", en: row.title_en ?? "" }
        : null,
      description: row.description_pt || row.description_en
        ? { pt: row.description_pt ?? "", en: row.description_en ?? "" }
        : null,
      imageUrl,
      displayOrder: row.display_order,
      isPublished: row.is_published,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }];
  });
}

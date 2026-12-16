"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  removeStoredImages,
  requireAdminSupabase,
} from "@/lib/admin-content";

const uuidSchema = z.string().uuid();
const coverPathSchema = z.string().regex(/^covers\/[0-9a-f-]{36}\.webp$/i);
const photoPathSchema = z.string().regex(/^gallery\/[0-9a-f-]{36}\.webp$/i);

const categorySchema = z.object({
  slug: z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  namePt: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  descriptionPt: z.string().trim().max(1000),
  descriptionEn: z.string().trim().max(1000),
  displayOrder: z.number().int().min(0).max(100000),
  isPublished: z.boolean(),
});

const photoFieldsSchema = z.object({
  categoryId: uuidSchema,
  titlePt: z.string().trim().max(160),
  titleEn: z.string().trim().max(160),
  descriptionPt: z.string().trim().max(2000),
  descriptionEn: z.string().trim().max(2000),
  displayOrder: z.number().int().min(0).max(100000),
  isPublished: z.boolean(),
  showOnHomepage: z.boolean(),
});

function getString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getNumber(formData: FormData, name: string) {
  const value = Number(getString(formData, name) || "0");
  return Number.isFinite(value) ? value : Number.NaN;
}

function getPublished(formData: FormData) {
  return getCheckbox(formData, "isPublished");
}

function getCheckbox(formData: FormData, name: string) {
  return getString(formData, name) === "on";
}

function revalidateAdminAndPublicPages() {
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/pt");
  revalidatePath("/en");
  revalidatePath("/pt/portfolio");
  revalidatePath("/en/portfolio");
  revalidatePath("/pt/portfolio/[category]", "page");
  revalidatePath("/en/portfolio/[category]", "page");
}

export async function createCategory(formData: FormData) {
  const coverStoragePath = getString(formData, "coverStoragePath");
  const parsed = categorySchema.safeParse({
    slug: getString(formData, "slug"),
    namePt: getString(formData, "namePt"),
    nameEn: getString(formData, "nameEn"),
    descriptionPt: getString(formData, "descriptionPt"),
    descriptionEn: getString(formData, "descriptionEn"),
    displayOrder: getNumber(formData, "displayOrder"),
    isPublished: getPublished(formData),
  });

  if (
    getString(formData, "uploadInProgress") === "true" ||
    !parsed.success ||
    !coverPathSchema.safeParse(coverStoragePath).success
  ) {
    redirect("/admin/categories/new?error=invalid");
  }

  const supabase = await requireAdminSupabase();
  const { error } = await supabase.from("categories").insert({
    slug: parsed.data.slug,
    name_pt: parsed.data.namePt,
    name_en: parsed.data.nameEn,
    description_pt: parsed.data.descriptionPt || null,
    description_en: parsed.data.descriptionEn || null,
    cover_image_url: coverStoragePath,
    cover_storage_path: coverStoragePath,
    display_order: parsed.data.displayOrder,
    is_published: parsed.data.isPublished,
  });

  if (error) {
    const cleanupSucceeded = await removeStoredImages(supabase, [coverStoragePath]);
    redirect(cleanupSucceeded ? "/admin/categories/new?error=save" : "/admin/categories/new?error=cleanup");
  }

  revalidateAdminAndPublicPages();
  redirect("/admin/categories?created=1");
}

export async function updateCategory(formData: FormData) {
  const id = getString(formData, "id");
  const coverStoragePath = getString(formData, "coverStoragePath");
  const parsed = categorySchema.safeParse({
    slug: getString(formData, "slug"),
    namePt: getString(formData, "namePt"),
    nameEn: getString(formData, "nameEn"),
    descriptionPt: getString(formData, "descriptionPt"),
    descriptionEn: getString(formData, "descriptionEn"),
    displayOrder: getNumber(formData, "displayOrder"),
    isPublished: getPublished(formData),
  });

  if (
    getString(formData, "uploadInProgress") === "true" ||
    !uuidSchema.safeParse(id).success ||
    !parsed.success
  ) {
    redirect("/admin/categories?error=invalid");
  }
  if (coverStoragePath && !coverPathSchema.safeParse(coverStoragePath).success) {
    redirect(`/admin/categories/${id}?error=invalid`);
  }

  const supabase = await requireAdminSupabase();
  const { data: current, error: currentError } = await supabase
    .from("categories")
    .select("cover_storage_path")
    .eq("id", id)
    .maybeSingle();

  if (currentError || !current) redirect("/admin/categories?error=notfound");

  const newPath = coverStoragePath || current.cover_storage_path;
  const { error } = await supabase
    .from("categories")
    .update({
      slug: parsed.data.slug,
      name_pt: parsed.data.namePt,
      name_en: parsed.data.nameEn,
      description_pt: parsed.data.descriptionPt || null,
      description_en: parsed.data.descriptionEn || null,
      cover_image_url: newPath,
      cover_storage_path: newPath,
      display_order: parsed.data.displayOrder,
      is_published: parsed.data.isPublished,
    })
    .eq("id", id);

  if (error) redirect(`/admin/categories/${id}?error=save`);

  if (coverStoragePath && current.cover_storage_path && coverStoragePath !== current.cover_storage_path) {
    if (!(await removeStoredImages(supabase, [current.cover_storage_path]))) {
      revalidateAdminAndPublicPages();
      redirect(`/admin/categories/${id}?warning=cleanup`);
    }
  }

  revalidateAdminAndPublicPages();
  redirect(`/admin/categories/${id}?saved=1`);
}

export async function deleteCategory(formData: FormData) {
  const id = getString(formData, "id");
  if (!uuidSchema.safeParse(id).success) redirect("/admin/categories?error=invalid");

  const supabase = await requireAdminSupabase();
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("cover_storage_path")
    .eq("id", id)
    .maybeSingle();

  if (categoryError || !category) redirect("/admin/categories?error=notfound");

  const photoPaths: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data: photos, error: photosError } = await supabase
      .from("photographs")
      .select("storage_path")
      .eq("category_id", id)
      .range(offset, offset + 999);
    if (photosError) redirect(`/admin/categories/${id}?error=load`);
    photoPaths.push(
      ...(photos ?? [])
        .map((photo) => photo.storage_path)
        .filter((path): path is string => Boolean(path)),
    );
    if (!photos || photos.length < 1000) break;
  }

  const { error: deleteError } = await supabase.from("categories").delete().eq("id", id);
  if (deleteError) redirect(`/admin/categories/${id}?error=delete`);

  const paths = [
    category.cover_storage_path,
    ...photoPaths,
  ].filter((path): path is string => Boolean(path));

  if (paths.length && !(await removeStoredImages(supabase, paths))) {
    revalidateAdminAndPublicPages();
    redirect("/admin/categories?warning=cleanup");
  }

  revalidateAdminAndPublicPages();
  redirect("/admin/categories?deleted=1");
}

export async function createPhotographs(formData: FormData) {
  const categoryId = getString(formData, "categoryId");
  const paths = formData.getAll("storagePath").filter(
    (value): value is string => typeof value === "string",
  );
  const parsed = photoFieldsSchema.safeParse({
    categoryId: getString(formData, "categoryId"),
    titlePt: getString(formData, "titlePt"),
    titleEn: getString(formData, "titleEn"),
    descriptionPt: getString(formData, "descriptionPt"),
    descriptionEn: getString(formData, "descriptionEn"),
    displayOrder: getNumber(formData, "displayOrder"),
    isPublished: getPublished(formData),
    showOnHomepage: getCheckbox(formData, "showOnHomepage"),
  });

  if (
    !parsed.success ||
    getString(formData, "uploadInProgress") === "true" ||
    paths.length < 1 ||
    paths.length > 30 ||
    paths.some((path) => !photoPathSchema.safeParse(path).success)
  ) {
    redirect(
      uuidSchema.safeParse(categoryId).success
        ? `/admin/categories/${categoryId}?error=upload`
        : "/admin/categories?error=upload",
    );
  }

  const supabase = await requireAdminSupabase();
  const { error } = await supabase.from("photographs").insert(
    paths.map((path, index) => ({
      category_id: parsed.data.categoryId,
      title_pt: parsed.data.titlePt || null,
      title_en: parsed.data.titleEn || null,
      description_pt: parsed.data.descriptionPt || null,
      description_en: parsed.data.descriptionEn || null,
      image_url: path,
      storage_path: path,
      display_order: parsed.data.displayOrder + index,
      is_published: parsed.data.isPublished,
      show_on_homepage: parsed.data.showOnHomepage,
    })),
  );

  if (error) {
    const cleanupSucceeded = await removeStoredImages(supabase, paths);
    redirect(
      cleanupSucceeded
        ? `/admin/categories/${parsed.data.categoryId}?error=save`
        : `/admin/categories/${parsed.data.categoryId}?error=cleanup`,
    );
  }

  revalidateAdminAndPublicPages();
  redirect(`/admin/categories/${parsed.data.categoryId}?photosCreated=${paths.length}`);
}

export async function updatePhotograph(formData: FormData) {
  const id = getString(formData, "id");
  const newPath = getString(formData, "storagePath");
  const parsed = photoFieldsSchema.safeParse({
    categoryId: getString(formData, "categoryId"),
    titlePt: getString(formData, "titlePt"),
    titleEn: getString(formData, "titleEn"),
    descriptionPt: getString(formData, "descriptionPt"),
    descriptionEn: getString(formData, "descriptionEn"),
    displayOrder: getNumber(formData, "displayOrder"),
    isPublished: getPublished(formData),
    showOnHomepage: getCheckbox(formData, "showOnHomepage"),
  });

  if (
    getString(formData, "uploadInProgress") === "true" ||
    !uuidSchema.safeParse(id).success ||
    !parsed.success
  ) {
    redirect("/admin/categories?error=invalid");
  }
  if (newPath && !photoPathSchema.safeParse(newPath).success) {
    redirect(`/admin/photos/${id}?error=invalid`);
  }

  const supabase = await requireAdminSupabase();
  const { data: current, error: currentError } = await supabase
    .from("photographs")
    .select("storage_path,category_id,image_url")
    .eq("id", id)
    .maybeSingle();
  if (currentError || !current) redirect("/admin/categories?error=notfound");

  const imagePath = newPath || current.storage_path;
  const { error } = await supabase
    .from("photographs")
    .update({
      category_id: parsed.data.categoryId,
      title_pt: parsed.data.titlePt || null,
      title_en: parsed.data.titleEn || null,
      description_pt: parsed.data.descriptionPt || null,
      description_en: parsed.data.descriptionEn || null,
      image_url: imagePath ?? current.image_url,
      storage_path: imagePath,
      display_order: parsed.data.displayOrder,
      is_published: parsed.data.isPublished,
      show_on_homepage: parsed.data.showOnHomepage,
    })
    .eq("id", id);

  if (error) redirect(`/admin/photos/${id}?error=save`);

  if (newPath && current.storage_path && newPath !== current.storage_path) {
    if (!(await removeStoredImages(supabase, [current.storage_path]))) {
      revalidateAdminAndPublicPages();
      redirect(`/admin/photos/${id}?warning=cleanup`);
    }
  }

  revalidateAdminAndPublicPages();
  redirect(`/admin/categories/${parsed.data.categoryId}?photoSaved=1`);
}

export async function deletePhotograph(formData: FormData) {
  const id = getString(formData, "id");
  if (!uuidSchema.safeParse(id).success) redirect("/admin/categories?error=invalid");

  const supabase = await requireAdminSupabase();
  const { data: photo, error: photoError } = await supabase
    .from("photographs")
    .select("storage_path,category_id")
    .eq("id", id)
    .maybeSingle();

  if (photoError || !photo) redirect("/admin/categories?error=notfound");

  const { error: deleteError } = await supabase.from("photographs").delete().eq("id", id);
  if (deleteError) redirect(`/admin/categories/${photo.category_id}?error=delete`);

  if (photo.storage_path) {
    if (!(await removeStoredImages(supabase, [photo.storage_path]))) {
      revalidateAdminAndPublicPages();
      redirect(`/admin/categories/${photo.category_id}?warning=cleanup`);
    }
  }

  revalidateAdminAndPublicPages();
  redirect(`/admin/categories/${photo.category_id}?photoDeleted=1`);
}

import { getAdminSupabaseClient } from "@/lib/admin";
import { redirect } from "next/navigation";
import {
  createSignedImageUrlsWithFallback,
  summarizeStorageError,
  type StorageErrorDetails,
} from "@/lib/storage-images";

type SupabaseServerClient = NonNullable<
  Awaited<ReturnType<typeof getAdminSupabaseClient>>
>;

export type ImagePreviewFailure = {
  kind: "missing_path" | "invalid_path" | "not_found" | "access_denied" | "signing_failed";
  message: string;
};

export type ImagePreviewResult =
  | { url: string; error: null }
  | { url: null; error: ImagePreviewFailure };

const storagePathPattern =
  /^(?:covers|gallery)\/[A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;

function loggablePath(path: string | null) {
  if (!path) return null;
  return storagePathPattern.test(path) ? path : "[redacted invalid storage path]";
}

function failedPreview(path: string | null, details: StorageErrorDetails): ImagePreviewResult {
  const normalized = `${details.message} ${details.code ?? ""} ${details.statusCode ?? ""}`.toLowerCase();
  let kind: ImagePreviewFailure["kind"];
  let message: string;

  if (!path) {
    kind = "missing_path";
    message = "Não existe um caminho de armazenamento associado a esta imagem.";
  } else if (!storagePathPattern.test(path)) {
    kind = "invalid_path";
    message = "O caminho da imagem tem um formato inválido para o bucket de fotografias.";
  } else if (
    details.status === 401 ||
    details.status === 403 ||
    /access.?denied|unauthori[sz]ed|permission denied/.test(normalized)
  ) {
    kind = "access_denied";
    message = "Acesso recusado ao bucket; verifica a sessão administrativa e a política RLS.";
  } else if (
    details.status === 404 ||
    /object not found|object does not exist|not found|does not exist or you do not have access|no such key|nosuchkey/.test(normalized)
  ) {
    kind = "not_found";
    message = "O ficheiro não foi encontrado ou está oculto pela política de acesso do bucket.";
  } else if (details.status === 400 && /invalid|malformed|path/.test(normalized)) {
    kind = "invalid_path";
    message = "O caminho da imagem foi rejeitado como inválido pelo bucket.";
  } else {
    kind = "signing_failed";
    message = "O Supabase não conseguiu gerar uma URL assinada para esta imagem.";
  }

  console.error("[admin-image-preview] Unable to create signed image URL", {
    bucket: "photography",
    path: loggablePath(path),
    kind,
    message: details.message,
    status: details.status,
    statusCode: details.statusCode,
    code: details.code,
  });

  return { url: null, error: { kind, message } };
}

export async function requireAdminSupabase() {
  const supabase = await getAdminSupabaseClient();
  if (!supabase) redirect("/admin/login");
  return supabase;
}

export async function createSignedImageUrl(
  supabase: SupabaseServerClient,
  path: string | null,
): Promise<ImagePreviewResult> {
  const [preview] = await createSignedImageUrls(supabase, [path]);
  return preview;
}

export async function createSignedImageUrls(
  supabase: SupabaseServerClient,
  paths: Array<string | null>,
): Promise<ImagePreviewResult[]> {
  const resultByPath = new Map<string, ImagePreviewResult>();
  const requestedPaths = [...new Set(paths.filter((path): path is string => Boolean(path)))];
  const validPaths = requestedPaths.filter((path) => {
    if (storagePathPattern.test(path)) return true;
    resultByPath.set(
      path,
      failedPreview(path, {
        message: "Path must use a covers/ or gallery/ storage key.",
      }),
    );
    return false;
  });

  if (validPaths.length) {
    const { results, batchError } = await createSignedImageUrlsWithFallback(
      supabase,
      validPaths,
      60 * 60,
    );
    if (batchError) {
      console.warn("[admin-image-preview] Batch signing failed; individual fallback attempted", {
        bucket: "photography",
        pathCount: validPaths.length,
        ...summarizeStorageError(batchError),
      });
    }

    for (const path of validPaths) {
      const result = results.get(path);
      if (result?.url) {
        resultByPath.set(path, { url: result.url, error: null });
      } else {
        resultByPath.set(
          path,
          failedPreview(
            path,
            summarizeStorageError(result?.error ?? "Storage returned no signed URL."),
          ),
        );
      }
    }
  }

  const missingPath = paths.some((path) => !path)
    ? failedPreview(null, { message: "Database row has no storage_path." })
    : null;
  return paths.map((path) => (path ? resultByPath.get(path)! : missingPath!));
}

export async function removeStoredImages(
  supabase: SupabaseServerClient,
  paths: string[],
) {
  for (let offset = 0; offset < paths.length; offset += 100) {
    const { error } = await supabase.storage
      .from("photography")
      .remove(paths.slice(offset, offset + 100));
    if (error) return false;
  }
  return true;
}

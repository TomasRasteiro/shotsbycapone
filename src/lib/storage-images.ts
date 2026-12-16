import type { createSupabaseServerClient } from "@/lib/supabase/server";

type SupabaseServerClient = NonNullable<
  Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

export type SignedImageResult =
  | { url: string; error: null }
  | { url: null; error: unknown };

export type StorageErrorDetails = {
  message: string;
  status?: number;
  statusCode?: string;
  code?: string;
};

export function summarizeStorageError(error: unknown): StorageErrorDetails {
  const record =
    typeof error === "object" && error !== null
      ? (error as Record<string, unknown>)
      : {};
  const rawMessage =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : typeof record.message === "string"
          ? record.message
          : "Unknown storage error";
  const message = rawMessage
    .replace(/https?:\/\/[^\s"'<>]+/gi, "[redacted URL]")
    .replace(/([?&](?:token|access_token|refresh_token|apikey)=)[^&\s"'<>]*/gi, "$1[redacted]");

  return {
    message,
    status: typeof record.status === "number" ? record.status : undefined,
    statusCode: typeof record.statusCode === "string" ? record.statusCode : undefined,
    code: typeof record.code === "string" ? record.code : undefined,
  };
}

export async function createSignedImageUrlsWithFallback(
  supabase: SupabaseServerClient,
  paths: string[],
  expiresIn: number,
): Promise<{ results: Map<string, SignedImageResult>; batchError: unknown | null }> {
  const results = new Map<string, SignedImageResult>();
  const uniquePaths = [...new Set(paths)];
  let batchError: unknown | null = null;

  try {
    const { data, error } = await supabase.storage
      .from("photography")
      .createSignedUrls(uniquePaths, expiresIn);

    if (error) {
      batchError = error;
    } else {
      uniquePaths.forEach((path, index) => {
        const item = data?.[index];
        results.set(
          path,
          item?.signedUrl
            ? { url: item.signedUrl, error: null }
            : { url: null, error: item?.error ?? "Storage returned no signed URL." },
        );
      });
    }
  } catch (error) {
    batchError = error;
  }

  for (const path of uniquePaths) {
    if (results.get(path)?.url) continue;

    try {
      const { data, error } = await supabase.storage
        .from("photography")
        .createSignedUrl(path, expiresIn);
      results.set(
        path,
        data?.signedUrl
          ? { url: data.signedUrl, error: null }
          : { url: null, error: error ?? "Storage returned no signed URL." },
      );
    } catch (error) {
      results.set(path, { url: null, error });
    }
  }

  return { results, batchError };
}

import type { ImagePreviewResult } from "@/lib/admin-content";

export function ImagePreviewFallback({ preview }: { preview: ImagePreviewResult }) {
  if (preview.url !== null) return null;

  return (
    <div
      role="status"
      className="flex h-full w-full items-center justify-center bg-[#e7e3dc] p-4 text-center"
    >
      <p className="max-w-sm text-xs leading-relaxed text-[#713b32]">
        <span className="mb-1 block font-semibold">Pré-visualização indisponível</span>
        {preview.error.message}
      </p>
    </div>
  );
}

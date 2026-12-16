"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import type { ImagePreviewFailure } from "@/lib/admin-content";

type UploadItem = {
  id: string;
  name: string;
  path?: string;
  previewUrl?: string;
  progress: number;
  error?: string;
};

type ImageUploadFieldProps = {
  name: string;
  kind: "cover" | "photo";
  multiple?: boolean;
  initialPath?: string | null;
  initialPreviewUrl?: string | null;
  initialPreviewError?: ImagePreviewFailure | null;
  label: string;
};

const accept = ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";

export function ImageUploadField({
  name,
  kind,
  multiple = false,
  initialPath = null,
  initialPreviewUrl = null,
  initialPreviewError = null,
  label,
}: ImageUploadFieldProps) {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  function uploadFile(file: File) {
    const id = crypto.randomUUID();
    setUploads((current) => [...current, { id, name: file.name, progress: 0 }]);

    const body = new FormData();
    body.append("file", file);
    body.append("kind", kind);

    return new Promise<void>((resolve) => {
      const request = new XMLHttpRequest();
      request.open("POST", "/api/admin/upload");
      request.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        const progress = Math.round((event.loaded / event.total) * 100);
        setUploads((current) =>
          current.map((item) => (item.id === id ? { ...item, progress } : item)),
        );
      };
      request.onload = () => {
        let payload: { path?: string; previewUrl?: string; error?: string } = {};
        try {
          payload = JSON.parse(request.responseText) as typeof payload;
        } catch {
          payload.error = "Não foi possível ler a resposta do servidor.";
        }

        if (request.status < 200 || request.status >= 300 || !payload.path || !payload.previewUrl) {
          setUploads((current) =>
            current.map((item) =>
              item.id === id
                ? { ...item, error: payload.error ?? "Não foi possível carregar a imagem." }
                : item,
            ),
          );
          resolve();
          return;
        }

        setUploads((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, path: payload.path, previewUrl: payload.previewUrl, progress: 100 }
              : item,
          ),
        );
        resolve();
      };
      request.onerror = () => {
        setUploads((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, error: "Falha de ligação ao enviar a imagem." }
              : item,
          ),
        );
        resolve();
      };
      request.send(body);
    });
  }

  async function uploadSelectedFiles(files: File[]) {
    setIsUploading(true);
    for (const file of files) {
      await uploadFile(file);
    }
    setIsUploading(false);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (!selected.length) return;

    if (!multiple) {
      setUploads([]);
    }
    void uploadSelectedFiles(multiple ? selected : selected.slice(0, 1));
    event.target.value = "";
  }

  const uploadedPaths = uploads.filter((item) => item.path);
  const currentSingle = uploadedPaths[uploadedPaths.length - 1];
  const currentPath = currentSingle?.path ?? initialPath ?? "";
  const currentPreview = currentSingle?.previewUrl ?? initialPreviewUrl;
  const uploadHelpId = `${name}-upload-help`;

  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
        {label}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          aria-describedby={uploadHelpId}
          disabled={isUploading}
          onChange={handleChange}
          className="block w-full text-sm file:mr-4 file:border-0 file:bg-[#1a1a18] file:px-4 file:py-3 file:text-xs file:font-semibold file:tracking-[0.1em] file:text-[#f2efe9]"
        />
      </label>
      <p id={uploadHelpId} className="text-xs leading-relaxed text-[#77736b]">
        Formatos aceites: JPG/JPEG, PNG, WebP e AVIF. Máximo 20 MB por ficheiro.
        {" "}As imagens são convertidas para WebP após o upload.
      </p>

      {!multiple ? (
        <input type="hidden" name={name} value={currentPath} />
      ) : (
        uploadedPaths.map((item) => (
          <input key={item.id} type="hidden" name={name} value={item.path} />
        ))
      )}
      <input type="hidden" name="uploadInProgress" value={isUploading ? "true" : "false"} />

      {currentPreview && !multiple ? (
        <div className="image-frame relative h-52 w-full max-w-sm">
          <Image
            src={currentPreview}
            alt="Pré-visualização da imagem"
            fill
            sizes="(max-width: 640px) 100vw, 384px"
            className="object-cover"
            unoptimized
          />
        </div>
      ) : null}
      {!currentPreview && !multiple && initialPreviewError ? (
        <p role="status" className="max-w-xl border border-amber-900/20 bg-amber-900/5 p-3 text-xs leading-relaxed text-[#713b32]">
          <strong>Pré-visualização indisponível.</strong> {initialPreviewError.message}
          {" "}Podes continuar a editar os campos ou carregar uma nova imagem.
        </p>
      ) : null}

      {uploads.length ? (
        <ul className="grid gap-2" aria-live="polite">
          {uploads.map((item) => (
            <li key={item.id} className="flex items-center gap-3 border-b border-black/10 py-2 text-xs">
              {multiple && item.previewUrl ? (
                <span className="image-frame relative h-12 w-12 shrink-0">
                  <Image src={item.previewUrl} alt="" fill sizes="48px" className="object-cover" unoptimized />
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              {item.error ? (
                <span className="text-red-700">{item.error}</span>
              ) : item.path ? (
                <span className="text-green-800">Pronta</span>
              ) : (
                <span>{item.progress}%</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {isUploading ? (
        <p role="status" className="text-xs text-[#77736b]">A carregar e validar a imagem…</p>
      ) : null}
    </div>
  );
}

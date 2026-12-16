import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import sharp from "sharp";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSupabaseClient } from "@/lib/admin";

const maxFileSize = 20 * 1024 * 1024;
const allowedFormats: Record<string, { mime: string; extensions: readonly string[] }> = {
  jpeg: { mime: "image/jpeg", extensions: [".jpg", ".jpeg"] },
  png: { mime: "image/png", extensions: [".png"] },
  webp: { mime: "image/webp", extensions: [".webp"] },
  avif: { mime: "image/avif", extensions: [".avif"] },
} as const;

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 403 });
  }

  const supabase = await getAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxFileSize + 64 * 1024) {
    return NextResponse.json({ error: "O ficheiro excede o limite de 20 MB." }, { status: 413 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const kind = formData.get("kind");

  if (!(file instanceof File) || (kind !== "cover" && kind !== "photo")) {
    return NextResponse.json({ error: "Ficheiro inválido." }, { status: 400 });
  }

  if (file.size === 0 || file.size > maxFileSize) {
    return NextResponse.json({ error: "O ficheiro excede o limite de 20 MB ou está vazio." }, { status: 413 });
  }

  const extension = extname(file.name).toLowerCase();
  const formatEntry = Object.entries(allowedFormats).find(
    ([, value]) => value.extensions.includes(extension),
  );
  if (!formatEntry) {
    return NextResponse.json({ error: "Formato não permitido. Usa JPEG, PNG, WebP ou AVIF." }, { status: 415 });
  }

  const [format, expected] = formatEntry;
  if (file.type !== expected.mime) {
    return NextResponse.json({ error: "O tipo de ficheiro não corresponde ao formato." }, { status: 415 });
  }

  const source = Buffer.from(await file.arrayBuffer());
  let webp: Buffer;

  try {
    const image = sharp(source, { limitInputPixels: 40_000_000, failOn: "error" });
    const metadata = await image.metadata();

    if (
      metadata.format !== format ||
      !metadata.width ||
      !metadata.height ||
      metadata.width * metadata.height > 40_000_000
    ) {
      return NextResponse.json({ error: "A imagem é inválida ou demasiado grande." }, { status: 415 });
    }

    webp = await sharp(source, { limitInputPixels: 40_000_000, failOn: "error" })
      .rotate()
      .webp({ quality: 96, effort: 4 })
      .toBuffer();
  } catch {
    return NextResponse.json({ error: "Não foi possível processar esta imagem." }, { status: 415 });
  }

  if (webp.byteLength > maxFileSize) {
    return NextResponse.json({ error: "A imagem processada excede o limite permitido." }, { status: 413 });
  }

  const { data: rateAllowed, error: rateError } = await supabase.rpc("consume_admin_upload_slot");
  if (rateError) {
    return NextResponse.json({ error: "Não foi possível validar o limite de uploads." }, { status: 503 });
  }
  if (!rateAllowed) {
    return NextResponse.json(
      { error: "Limite atingido: máximo de 30 imagens em 10 minutos." },
      { status: 429 },
    );
  }

  const folder = kind === "cover" ? "covers" : "gallery";
  const storagePath = `${folder}/${randomUUID()}.webp`;
  const { error: uploadError } = await supabase.storage
    .from("photography")
    .upload(storagePath, webp, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: "Não foi possível guardar a imagem." }, { status: 500 });
  }

  const { data: signedImage, error: signedUrlError } = await supabase.storage
    .from("photography")
    .createSignedUrl(storagePath, 60 * 60);

  if (signedUrlError) {
    await supabase.storage.from("photography").remove([storagePath]);
    return NextResponse.json({ error: "Não foi possível preparar a pré-visualização." }, { status: 500 });
  }

  return NextResponse.json({
    path: storagePath,
    previewUrl: signedImage.signedUrl,
    format: "webp",
  });
}

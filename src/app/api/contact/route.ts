import { z } from "zod";
import nodemailer from "nodemailer";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";

const recipient = "sitecapone@gmail.com";
const maxBodyBytes = 16 * 1024;
const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .refine((value) => !/[\r\n\u0000-\u001f\u007f]/u.test(value)),
  email: z.string().trim().min(1).max(254).email(),
  subject: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .refine((value) => !/[\r\n\u0000-\u001f\u007f]/u.test(value)),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(),
}).strict();

const messages = {
  pt: {
    invalid: "Verifique os campos e tente novamente.",
    tooLarge: "A mensagem é demasiado grande. Reduza o conteúdo e tente novamente.",
    invalidRequest: "Não foi possível validar o pedido. Tente novamente.",
    unavailable: "O envio por email não está configurado neste momento. Tente mais tarde ou escreva para shotsbycapone@gmail.com.",
    failed: "Não foi possível enviar a mensagem agora. Tente novamente mais tarde.",
    success: "Mensagem enviada. Obrigado pelo contacto.",
  },
  en: {
    invalid: "Please check the fields and try again.",
    tooLarge: "The message is too large. Shorten it and try again.",
    invalidRequest: "We could not validate the request. Please try again.",
    unavailable: "Email delivery is not configured right now. Please try later or email shotsbycapone@gmail.com.",
    failed: "Your message could not be sent. Please try again later.",
    success: "Message sent. Thank you for getting in touch.",
  },
} as const;

function getLocale(request: NextRequest): "pt" | "en" {
  return request.nextUrl.searchParams.get("locale") === "pt" ? "pt" : "en";
}

function jsonMessage(locale: "pt" | "en", key: keyof (typeof messages)["pt"], status: number) {
  return NextResponse.json({ message: messages[locale][key] }, { status });
}

async function readJsonBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false as const, tooLarge: false };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > maxBodyBytes) {
        return { ok: false as const, tooLarge: true };
      }
      chunks.push(value);
    }

    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return {
      ok: true as const,
      payload: JSON.parse(new TextDecoder().decode(body)) as unknown,
    };
  } catch {
    return { ok: false as const, tooLarge: false };
  }
}

export async function POST(request: NextRequest) {
  const locale = getLocale(request);

  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return jsonMessage(locale, "invalidRequest", 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonMessage(locale, "invalidRequest", 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
    return jsonMessage(locale, "tooLarge", 413);
  }

  const body = await readJsonBody(request);
  if (!body.ok && body.tooLarge) {
    return jsonMessage(locale, "tooLarge", 413);
  }
  if (!body.ok) {
    return jsonMessage(locale, "invalid", 400);
  }
  const { payload } = body;

  if (
    payload &&
    typeof payload === "object" &&
    "website" in payload &&
    typeof payload.website === "string" &&
    payload.website.trim().length > 0
  ) {
    return jsonMessage(locale, "success", 200);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonMessage(locale, "invalid", 400);
  }

  const sender = process.env.GMAIL_SMTP_USER?.trim().toLowerCase();
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (sender !== recipient || !appPassword) {
    return jsonMessage(locale, "unavailable", 503);
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: sender, pass: appPassword },
  });

  try {
    await transporter.sendMail({
      from: `ShotsbyCapone <${sender}>`,
      to: recipient,
      replyTo: { name: parsed.data.name, address: parsed.data.email },
      subject: `Contact form: ${parsed.data.subject}`,
      text: [
        `Name: ${parsed.data.name}`,
        `Email: ${parsed.data.email}`,
        `Subject: ${parsed.data.subject}`,
        "",
        parsed.data.message,
      ].join("\n"),
    });
  } catch {
    console.error("Contact message could not be delivered via Gmail SMTP.");
    return jsonMessage(locale, "failed", 502);
  } finally {
    transporter.close();
  }

  return jsonMessage(locale, "success", 200);
}

"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";

export function ContactForm({ locale }: { locale: Locale }) {
  const pt = locale === "pt";
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("");
    setIsSending(true);

    try {
      const response = await fetch(`/api/contact?locale=${locale}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const result: unknown = await response.json();

      if (
        result &&
        typeof result === "object" &&
        "message" in result &&
        typeof result.message === "string"
      ) {
        setStatus(result.message);
      } else {
        setStatus(
          pt
            ? "Não foi possível enviar a mensagem agora. Tente novamente mais tarde."
            : "Your message could not be sent. Please try again later.",
        );
      }

      if (response.ok) {
        form.reset();
      }
    } catch {
      setStatus(
        pt
          ? "Não foi possível enviar a mensagem agora. Tente novamente mais tarde."
          : "Your message could not be sent. Please try again later.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form
      className="contact-form grid gap-6"
      onSubmit={handleSubmit}
      aria-busy={isSending}
    >
      <div
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
          {pt ? "Nome" : "Name"}
          <input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            className="contact-input"
          />
        </label>
        <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            className="contact-input"
          />
        </label>
      </div>
      <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
        {pt ? "Assunto" : "Subject"}
        <input
          name="subject"
          required
          minLength={2}
          maxLength={150}
          className="contact-input"
        />
      </label>
      <label className="grid gap-2 text-xs uppercase tracking-[0.12em]">
        {pt ? "Mensagem" : "Message"}
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          className="contact-input resize-y leading-7"
        />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={isSending}
          className="editorial-link disabled:cursor-wait disabled:opacity-50"
        >
          {isSending
            ? pt
              ? "A enviar..."
              : "Sending..."
            : pt
              ? "Enviar mensagem"
              : "Send message"}
        </button>
        {status ? (
          <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-[#77736b]">
            {status}
          </p>
        ) : null}
      </div>
    </form>
  );
}

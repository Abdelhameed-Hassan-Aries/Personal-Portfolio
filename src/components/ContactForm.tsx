"use client";

import { useId, useState } from "react";
import { site } from "@/data/portfolio";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full bg-transparent border-b border-ash-dim/55 py-2.5 text-[0.95rem] text-ink " +
  "placeholder:text-ash-dim/70 outline-none transition-colors duration-300 " +
  "focus:border-sodium hover:border-ash-dim";

export default function ContactForm() {
  const base = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not send.");
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-md" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${base}-name`} className="u-mono text-ash">
            Name
          </label>
          <input
            id={`${base}-name`}
            name="name"
            required
            autoComplete="name"
            className={`${field} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor={`${base}-email`} className="u-mono text-ash">
            Email
          </label>
          <input
            id={`${base}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            className={`${field} mt-1.5`}
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={`${base}-message`} className="u-mono text-ash">
          Message
        </label>
        <textarea
          id={`${base}-message`}
          name="message"
          rows={2}
          required
          className={`${field} mt-1.5 resize-none`}
        />
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="u-mono cursor-pointer border border-sodium/60 px-6 py-3 text-sodium transition-colors duration-300 hover:bg-sodium hover:text-void disabled:opacity-50"
        >
          {status === "sending" ? "Sending" : status === "sent" ? "Sent" : "Send"}
        </button>
        <a
          href={`mailto:${site.email}`}
          className="u-mono text-ash underline decoration-line underline-offset-4 transition-colors hover:text-ink"
        >
          {site.email}
        </a>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-4 min-h-5 text-[0.8rem] leading-relaxed text-ash"
      >
        {status === "error" ? (
          <span className="text-sodium">{error}</span>
        ) : status === "sent" ? (
          "Received."
        ) : (
          ""
        )}
      </p>
    </form>
  );
}

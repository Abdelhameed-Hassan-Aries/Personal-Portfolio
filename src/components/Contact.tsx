"use client";

import { useState } from "react";
import { siteConfig } from "@/data/portfolio";

type State = "idle" | "sending" | "sent" | "error";

const field =
  "mt-2 w-full border-b border-rule bg-transparent pb-2 text-[0.9375rem] text-mark outline-none transition-colors focus:border-commerce";

export default function Contact() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || `Failed (${res.status})`);
      setState("sent");
      form.reset();
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-h"
      className="shell py-16 md:py-24"
    >
      <div className="grid gap-10 border-t border-rule pt-4 md:grid-cols-2 md:gap-20">
        <div>
          <h2
            id="contact-h"
            className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] sm:text-[2rem]"
          >
            Contact
          </h2>
          <p className="mt-4 max-w-[30ch] text-[1.0625rem] leading-[1.5] text-mark-2">
            Open to senior frontend and Shopify engineering.
          </p>
          <a
            href={`mailto:${siteConfig.email}`}
            className="tag mt-6 inline-block !text-commerce underline decoration-commerce/40 underline-offset-4"
          >
            {siteConfig.email}
          </a>
        </div>

        <form onSubmit={onSubmit} className="grid gap-7">
          <div>
            <label htmlFor="c-name" className="tag">
              Name
            </label>
            <input
              id="c-name"
              name="name"
              required
              maxLength={120}
              autoComplete="name"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="c-email" className="tag">
              Email
            </label>
            <input
              id="c-email"
              name="email"
              type="email"
              required
              maxLength={320}
              autoComplete="email"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="c-msg" className="tag">
              Message
            </label>
            <textarea
              id="c-msg"
              name="message"
              required
              rows={3}
              maxLength={4000}
              className={`${field} resize-none`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={state === "sending"}
              className="tag !text-ground bg-mark px-4 py-3 transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {state === "sending"
                ? "Sending"
                : state === "sent"
                  ? "Sent"
                  : "Send"}
            </button>
            {state === "error" && (
              <p role="alert" className="tag !text-commerce max-w-[34ch] leading-4">
                {error}{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="underline underline-offset-2"
                >
                  {siteConfig.email}
                </a>
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

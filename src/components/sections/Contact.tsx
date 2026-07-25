"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import Section from "@/components/ui/Section";
import SectionHead from "@/components/ui/SectionHead";
import { Reveal } from "@/components/motion/Reveal";
import { contactData, siteConfig } from "@/data/portfolio";

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent" }
  | { state: "failed"; message: string };

type FieldName = "name" | "email" | "message";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const formId = useId();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const validate = (values: Record<FieldName, string>) => {
    const next: Partial<Record<FieldName, string>> = {};
    if (!values.name.trim()) next.name = "Please add your name.";
    if (!values.email.trim()) next.email = "Please add an email address.";
    else if (!EMAIL_RE.test(values.email.trim()))
      next.email = "That email address doesn't look right.";
    if (!values.message.trim()) next.message = "Please add a message.";
    return next;
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    };

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0] as FieldName;
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setStatus({
          state: "failed",
          message:
            payload.error ??
            "The message could not be sent. Please email me directly.",
        });
        return;
      }

      form.reset();
      setStatus({ state: "sent" });
    } catch {
      setStatus({
        state: "failed",
        message:
          "The message could not be sent — the network refused it. Please email me directly.",
      });
    }
  }

  const sending = status.state === "sending";

  return (
    <Section id="contact">
      <SectionHead
        id="contact"
        index={contactData.index}
        kicker={contactData.kicker}
        title={contactData.title}
        meta={siteConfig.availability}
      />

      <div className="mt-20 grid grid-cols-12 gap-x-6 gap-y-20 sm:mt-24 lg:gap-x-10">
        {/* ── Direct ───────────────────────────────────────── */}
        <div className="col-span-12 lg:col-span-5">
          <Reveal>
            <p className="text-lede max-w-[44ch] text-fg-2">
              {contactData.body}
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-12">
            <p className="text-label text-fg-3 uppercase">Email</p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="link-quiet font-display mt-3 inline-block text-[clamp(1.375rem,2.5vw,2.125rem)] leading-[1.1] tracking-[-0.018em] break-all text-fg"
            >
              {siteConfig.email}
            </a>
          </Reveal>

          <Reveal delay={0.16}>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-hairline pt-8">
              <div>
                <dt className="text-label text-fg-3 uppercase">Elsewhere</dt>
                <dd className="mt-3 flex flex-col items-start gap-2">
                  <a
                    href={siteConfig.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-quiet text-note text-fg-2 hover:text-fg"
                  >
                    GitHub
                  </a>
                  <a
                    href={siteConfig.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-quiet text-note text-fg-2 hover:text-fg"
                  >
                    LinkedIn
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-label text-fg-3 uppercase">Where</dt>
                <dd className="text-note mt-3 text-fg-2">
                  {siteConfig.location}
                  <br />
                  <span className="text-fg-3">{siteConfig.availability}</span>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        {/* ── Form ─────────────────────────────────────────── */}
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <Reveal delay={0.08}>
            <form
              ref={formRef}
              noValidate
              onSubmit={onSubmit}
              className="flex flex-col gap-10"
            >
              <Field
                id={`${formId}-name`}
                name="name"
                label={contactData.form.fields.name.label}
                placeholder={contactData.form.fields.name.placeholder}
                autoComplete="name"
                error={errors.name}
                disabled={sending}
              />
              <Field
                id={`${formId}-email`}
                name="email"
                type="email"
                label={contactData.form.fields.email.label}
                placeholder={contactData.form.fields.email.placeholder}
                autoComplete="email"
                error={errors.email}
                disabled={sending}
              />
              <Field
                id={`${formId}-message`}
                name="message"
                label={contactData.form.fields.message.label}
                placeholder={contactData.form.fields.message.placeholder}
                error={errors.message}
                disabled={sending}
                multiline
              />

              <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
                <button
                  type="submit"
                  disabled={sending}
                  className="text-label group inline-flex items-center gap-3 rounded-full border border-hairline px-6 py-3.5 text-fg uppercase transition-colors duration-500 hover:border-fg-3 hover:bg-elevated disabled:cursor-not-allowed disabled:text-fg-4"
                >
                  {sending ? contactData.form.sending : contactData.form.submit}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </button>

                <p
                  role="status"
                  aria-live="polite"
                  className="text-note max-w-[42ch] text-fg-2"
                >
                  {status.state === "sent" && contactData.form.success}
                </p>
              </div>

              {status.state === "failed" && (
                <p
                  role="alert"
                  className="text-note max-w-[54ch] border-l border-accent pl-5 text-fg-2"
                >
                  {status.message}{" "}
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="link-quiet text-fg"
                  >
                    {siteConfig.email}
                  </a>
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

type FieldProps = {
  id: string;
  name: FieldName;
  label: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
};

/**
 * Ruled inputs rather than boxes: a label above, a hairline beneath, and
 * a cobalt underline on focus. The rule doubles as the error indicator.
 */
function Field({
  id,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete,
  error,
  disabled,
  multiline,
}: FieldProps) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    name,
    placeholder,
    disabled,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: [
      "text-lede w-full border-b bg-transparent pt-3 pb-3.5 text-fg",
      "placeholder:text-fg-4 focus:outline-none",
      "transition-[border-color,color] duration-500",
      error
        ? "border-accent"
        : "border-hairline hover:border-hairline-loud focus:border-accent",
      "disabled:text-fg-3",
    ].join(" "),
  };

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-label text-fg-3 uppercase">
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={4} className={`${shared.className} resize-none`} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error && (
        <p id={errorId} className="text-note mt-3 text-fg-2">
          {error}
        </p>
      )}
    </div>
  );
}

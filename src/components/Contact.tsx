"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Phone, MapPin, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { GlowOrb, WireShape } from "./Decorative";
import { COMPANY, FORM_FIELDS } from "@/lib/site";
import { wait } from "@/lib/smooth";

type FieldName = (typeof FORM_FIELDS)[number]["name"];
type FormState = Record<FieldName, string>;
type Status = "idle" | "sending" | "sent";

const initialForm: FormState = { name: "", email: "", phone: "", message: "" };

export default function Contact() {
  const { t } = useLocale();
  const [values, setValues] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  function handleChange(name: FieldName, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setError("");
    setStatus("sending");

    try {
      await wait(900);
      await Promise.resolve();
      setStatus("sent");
    } catch {
      setError(t("contact_error"));
      setStatus("idle");
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <GlowOrb color="electric" className="-left-40 top-16 h-[460px] w-[460px]" opacity={0.14} />
      <GlowOrb color="ember" className="-right-32 bottom-10 h-80 w-80" opacity={0.1} />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow={t("contact_eyebrow")}
          title={
            <>
              {t("contact_title")}
            </>
          }
          sub={t("contact_sub")}
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <div className="relative flex h-full flex-col gap-6 overflow-hidden rounded-3xl border border-slate-900/10 bg-surface/60 p-8">
              <WireShape variant="cube" color="tech" className="absolute -right-8 -top-8 h-28 w-28 opacity-40" />

              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-mist">
                  {t("contact_direct_line")}
                </h3>
                <p className="mt-1 text-sm text-mist/60">
                  {t("contact_direct_line_desc")}
                </p>
              </div>

              <ul className="flex flex-col gap-4">
                <li>
                  <a
                    href={COMPANY.phonePrimaryHref}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-900/10 bg-ink/40 p-4 transition-all hover:border-tech/50 hover:shadow-glow-electric"
                  >
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-tech/25 bg-tech/10 text-tech">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
                        {t("contact_phone")}
                      </span>
                      <span className="text-base font-semibold text-mist">{COMPANY.phonePrimary}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={COMPANY.phoneSecondaryHref}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-900/10 bg-ink/40 p-4 transition-all hover:border-tech/50 hover:shadow-glow-electric"
                  >
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-tech/25 bg-tech/10 text-tech">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
                        {t("contact_phone")}
                      </span>
                      <span className="text-base font-semibold text-mist">{COMPANY.phoneSecondary}</span>
                    </span>
                  </a>
                </li>
                <li className="flex items-center gap-4 rounded-2xl border border-slate-900/10 bg-ink/40 p-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ember/25 bg-ember/10 text-ember">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist/40">
                      {t("contact_location")}
                    </span>
                    <span className="text-base font-semibold text-mist">{t("company_location")}</span>
                  </span>
                </li>
              </ul>

              <p className="mt-auto border-t border-slate-900/10 pt-5 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mist/40">
                {t("contact_response_under_24h")}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <form
              onSubmit={handleSubmit}
              className="relative flex h-full flex-col gap-5 rounded-3xl border border-slate-900/10 bg-surface/70 p-8"
              aria-label="Contact form"
              noValidate
            >
              {status === "sent" ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-tech/30 bg-tech/10 text-tech">
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-mist">
                    {t("contact_message_received")}
                  </h3>
                  <p className="max-w-sm text-sm leading-relaxed text-mist/65">
                    {t("contact_thanks").replace("{{name}}", values.name ? `, ${values.name.split(" ")[0]}` : "")}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <a
                      href={COMPANY.phonePrimaryHref}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-6 py-3 text-sm font-semibold text-mist shadow-sm transition-colors hover:border-tech/50 hover:bg-tech/10"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      {COMPANY.phonePrimary}
                    </a>
                    <a
                      href={COMPANY.phoneSecondaryHref}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-6 py-3 text-sm font-semibold text-mist shadow-sm transition-colors hover:border-tech/50 hover:bg-tech/10"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      {COMPANY.phoneSecondary}
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {FORM_FIELDS.map((field) => {
                    const labelKeyMap: Record<string, string> = {
                      name: "contact_form_name",
                      email: "contact_form_email",
                      phone: "contact_form_phone",
                      message: "contact_form_message",
                    };
                    const placeholderKeyMap: Record<string, string> = {
                      name: "contact_name_placeholder",
                      email: "contact_email_placeholder",
                      phone: "contact_phone_placeholder",
                      message: "contact_message_placeholder",
                    };
                    const label = `${t(labelKeyMap[field.name] ?? field.label)}${field.required ? ` ${t("contact_required")}` : ""}`;
                    if (field.type === "textarea") {
                      return (
                        <div key={field.name} className="flex flex-col gap-2">
                          <label
                            htmlFor={field.name}
                            className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mist/55"
                          >
                            {label}
                          </label>
                          <textarea
                            id={field.name}
                            name={field.name}
                            required={field.required}
                            rows={5}
                            placeholder={t(placeholderKeyMap[field.name] ?? field.placeholder)}
                            value={values[field.name]}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                            className="resize-none rounded-xl border border-slate-900/10 bg-ink/50 px-4 py-3 text-base text-mist placeholder:text-mist/30 transition-colors focus:border-tech/60 focus:outline-none sm:text-sm"
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={field.name} className="flex flex-col gap-2">
                        <label
                          htmlFor={field.name}
                          className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mist/55"
                        >
                          {label}
                        </label>
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          placeholder={t(placeholderKeyMap[field.name] ?? field.placeholder)}
                          value={values[field.name]}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          className="rounded-xl border border-slate-900/10 bg-ink/50 px-4 py-3 text-base text-mist placeholder:text-mist/30 transition-colors focus:border-tech/60 focus:outline-none sm:text-sm"
                        />
                      </div>
                    );
                  })}

                  {error ? (
                    <p role="alert" className="text-sm font-medium text-red-400">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-ember px-7 py-3.5 text-sm font-semibold text-ink transition-all hover:shadow-glow-ember hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === "sending" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {t("contact_sending")}
                      </>
                    ) : (
                      <>
                        {t("contact_send_message")}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-mist/40">
                    {t("contact_frontend_only")}
                  </p>
                </>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

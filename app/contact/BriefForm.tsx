"use client";

import { useActionState, useEffect, useRef } from "react";
import { Arrow } from "@/components/ui";
import { site } from "@/content/site";
import { submitBrief, type BriefState } from "./actions";

const TYPES = ["New house", "Renovation", "Addition or ADU", "Not sure yet"] as const;
const BUDGETS = ["", "Under $1.5M", "$1.5M to $3M", "$3M to $6M", "Over $6M", "Not sure yet"];
const TIMINGS = ["", "Within 6 months", "6 to 12 months", "1 to 2 years", "Just exploring"];
const LABELS: Record<string, string> = {
  name: "Your name",
  email: "Email",
  phone: "Phone",
  location: "Property location",
  type: "Project type",
  message: "Project description",
};

const field =
  "mt-2 block w-full border-0 border-b border-control bg-transparent px-0 py-2.5 text-body placeholder:text-graphite/70 focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 aria-[invalid=true]:border-[#9b2c1f]";

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={id} className="mt-2 text-small text-[#9b2c1f]">
      {msg}
    </p>
  ) : null;
}

/**
 * The project brief, laid out like a drawing title block.
 * Works without JavaScript (progressive enhancement via the server action).
 */
export function BriefForm() {
  const [state, action, pending] = useActionState<BriefState, FormData>(submitBrief, { status: "idle" });
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const e = state.errors ?? {};
  const v = state.values ?? {};

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") doneRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="border border-rule-strong bg-paper p-8 outline-none md:p-12">
        <p className="label text-bay">Brief received</p>
        <h2 className="heading mt-4 text-h2">Thank you. We’ll be in touch within two working days.</h2>
        <p className="mt-6 max-w-[48ch] text-graphite">
          A principal reads every brief. If it’s urgent, call the studio on{" "}
          <a href={site.phone.href} className="underline underline-offset-4">
            {site.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }

  const describe = (k: string, hint?: string) => [hint, e[k as keyof typeof e] ? `${k}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form action={action} noValidate className="border border-rule-strong bg-paper" aria-describedby="form-note">
      {state.status === "error" && Object.keys(e).length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="border-b border-rule-strong bg-[#f6e9e4] p-5 outline-none md:p-6"
        >
          <p className="font-medium">Please check {Object.keys(e).length === 1 ? "one field" : `${Object.keys(e).length} fields`}:</p>
          <ul className="mt-2 list-disc pl-5 text-small">
            {Object.entries(e).map(([k, msg]) => (
              <li key={k}>
                <a href={`#${k}`} className="underline underline-offset-4">
                  {LABELS[k] ?? k}
                </a>
                : {msg}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid md:grid-cols-2">
        <div className="border-b border-rule p-5 md:border-r md:p-6">
          <label htmlFor="name" className="label text-graphite">
            Your name <span aria-hidden="true">*</span>
          </label>
          <input id="name" name="name" autoComplete="name" required defaultValue={v.name} aria-invalid={!!e.name} aria-describedby={describe("name")} className={field} />
          <Err id="name-error" msg={e.name} />
        </div>
        <div className="border-b border-rule p-5 md:p-6">
          <label htmlFor="email" className="label text-graphite">
            Email <span aria-hidden="true">*</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required defaultValue={v.email} aria-invalid={!!e.email} aria-describedby={describe("email")} className={field} />
          <Err id="email-error" msg={e.email} />
        </div>
        <div className="border-b border-rule p-5 md:border-r md:p-6">
          <label htmlFor="phone" className="label text-graphite">
            Phone <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} aria-invalid={!!e.phone} aria-describedby={describe("phone")} className={field} />
          <Err id="phone-error" msg={e.phone} />
        </div>
        <div className="border-b border-rule p-5 md:p-6">
          <label htmlFor="location" className="label text-graphite">
            Property location <span aria-hidden="true">*</span>
          </label>
          <input id="location" name="location" required placeholder="e.g. Mill Valley, off Panoramic Hwy" defaultValue={v.location} aria-invalid={!!e.location} aria-describedby={describe("location")} className={field} />
          <Err id="location-error" msg={e.location} />
        </div>
      </div>

      <fieldset className="border-b border-rule p-5 md:p-6" aria-describedby={e.type ? "type-error" : undefined}>
        <legend className="label float-left w-full text-graphite">
          Project type <span aria-hidden="true">*</span>
        </legend>
        <div id="type" className="clear-both flex flex-wrap gap-2 pt-3">
          {TYPES.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} defaultChecked={v.type === t} required className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center border border-control px-4 text-small transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-vellum peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bay hover:border-ink">
                {t}
              </span>
            </label>
          ))}
        </div>
        <Err id="type-error" msg={e.type} />
      </fieldset>

      <div className="grid md:grid-cols-2">
        <div className="border-b border-rule p-5 md:border-r md:p-6">
          <label htmlFor="budget" className="label text-graphite">
            Construction budget <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <select id="budget" name="budget" defaultValue={v.budget ?? ""} className={field}>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b || "Choose a range"}
              </option>
            ))}
          </select>
        </div>
        <div className="border-b border-rule p-5 md:p-6">
          <label htmlFor="timing" className="label text-graphite">
            Timing <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <select id="timing" name="timing" defaultValue={v.timing ?? ""} className={field}>
            {TIMINGS.map((t) => (
              <option key={t} value={t}>
                {t || "Choose one"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-b border-rule p-5 md:p-6">
        <label htmlFor="message" className="label text-graphite">
          Project description <span aria-hidden="true">*</span>
        </label>
        <p id="message-hint" className="mt-1 text-small text-graphite">
          Lot size and slope, any existing structure, the scope you have in mind, and anything you know about zoning or easements.
        </p>
        <textarea id="message" name="message" rows={6} required defaultValue={v.message} aria-invalid={!!e.message} aria-describedby={describe("message", "message-hint")} className={`${field} resize-y`} />
        <Err id="message-error" msg={e.message} />
      </div>

      {/* Honeypot, hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col items-start justify-between gap-5 p-5 md:flex-row md:items-center md:p-6">
        <p id="form-note" className="max-w-[46ch] text-small text-graphite">
          Fields marked * are required. We only use these details to reply to you. See our{" "}
          <a href="/privacy" className="underline underline-offset-4">
            privacy notice
          </a>
          .
        </p>
        <button type="submit" disabled={pending} className="btn btn-ink w-full disabled:opacity-60 md:w-auto">
          {pending ? "Sending…" : "Send project brief"}
          <Arrow />
        </button>
      </div>
    </form>
  );
}

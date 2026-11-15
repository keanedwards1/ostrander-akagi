"use server";

import { z } from "zod";
import { site } from "@/content/site";

export type BriefState = {
  status: "idle" | "error" | "success";
  errors?: Partial<Record<keyof BriefInput, string>>;
  values?: Partial<Record<keyof BriefInput, string>>;
};

const schema = z.object({
  name: z.string().trim().min(2, { error: "Please enter your name." }).max(120),
  email: z.email({ error: "Please enter an email address we can reply to, like name@example.com." }).max(200),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((v) => v === "" || /^[+()\d\s.-]{7,}$/.test(v), { error: "Please enter a phone number, or leave this blank." }),
  location: z.string().trim().min(2, { error: "Please tell us roughly where the site is." }).max(120),
  type: z.enum(["New house", "Renovation", "Addition or ADU", "Not sure yet"], {
    error: "Please choose the kind of project.",
  }),
  budget: z.string().max(60),
  timing: z.string().max(60),
  message: z
    .string()
    .trim()
    .min(20, { error: "A sentence or two about the site and what you hope for helps us reply well (20 characters minimum)." })
    .max(4000),
});
type BriefInput = z.infer<typeof schema>;

export async function submitBrief(_prev: BriefState, formData: FormData): Promise<BriefState> {
  const raw = Object.fromEntries(
    ["name", "email", "phone", "location", "type", "budget", "timing", "message"].map((k) => [k, String(formData.get(k) ?? "")]),
  ) as Record<keyof BriefInput, string>;

  // Honeypot: real people never see or fill this field.
  if (String(formData.get("website") ?? "") !== "") return { status: "success" };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const errors: BriefState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof BriefInput;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "error", errors, values: raw };
  }

  const b = parsed.data;
  const text = [
    `New project brief from ${b.name} <${b.email}>`,
    b.phone && `Phone: ${b.phone}`,
    `Site: ${b.location}`,
    `Type: ${b.type}`,
    b.budget && `Budget: ${b.budget}`,
    b.timing && `Timing: ${b.timing}`,
    "",
    b.message,
  ]
    .filter(Boolean)
    .join("\n");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL ?? site.email;
  if (key) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? `Ostrander Akagi website <onboarding@resend.dev>`,
        to: [to],
        reply_to: b.email,
        subject: `Project brief — ${b.type}, ${b.location}`,
        text,
      }),
    });
    if (!res.ok) {
      console.error("Resend error", res.status, await res.text());
      return {
        status: "error",
        errors: { message: `Sorry — the brief didn’t send. Please email ${site.email} or call ${site.phone.display}.` },
        values: raw,
      };
    }
  } else {
    // No email provider configured (local development): log instead.
    console.info("[contact] RESEND_API_KEY not set; brief received:\n" + text);
  }
  return { status: "success" };
}

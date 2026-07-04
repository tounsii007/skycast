import { NextRequest, NextResponse } from "next/server";
import { addNewsletterSubscriber, confirmNewsletterSubscriber } from "@/lib/db";

// Newsletter capture (double-opt-in scaffold).
//   POST { email, locale, consent:true } → store a pending subscriber (requires consent).
//   GET  ?token=…                        → confirm a subscriber (the double-opt-in click).
// Sending the confirmation/newsletter itself needs an email provider wired later.

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const locale = typeof body?.locale === "string" ? body.locale : "de";
  if (body?.consent !== true) {
    return NextResponse.json({ ok: false, error: "consent-required" }, { status: 400 });
  }
  const token = await addNewsletterSubscriber(email, locale);
  return NextResponse.json({ ok: !!token }, { status: token ? 200 : 400 });
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const ok = await confirmNewsletterSubscriber(token);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}

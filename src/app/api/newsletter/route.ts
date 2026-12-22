import { NextRequest, NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validators";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "E-mail inválido." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    const email = parsed.data.email.trim().toLowerCase();
    const { error } = await admin.from("newsletter_subscribers").upsert(
      {
        email,
        full_name: parsed.data.full_name || "",
        status: "active",
        consent_given: true,
        source: body.source || "website",
      },
      { onConflict: "email" }
    );

    if (error) throw error;

    await admin.from("notifications").insert({
      audience: "staff",
      type: "newsletter",
      title: "Nova subscrição de Newsletter",
      message: `${email} subscreveu as novidades e promoções.`,
      link: "/admin/cms?tab=newsletter",
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json({ error: "Erro ao subscrever newsletter." }, { status: 500 });
  }
}

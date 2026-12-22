import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validators";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados de contacto inválidos." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    const { data, error } = await admin
      .from("contact_messages")
      .insert({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || "",
        whatsapp: parsed.data.whatsapp || "",
        subject: parsed.data.subject,
        message: parsed.data.message,
      })
      .select("id")
      .single();

    if (error) throw error;

    await admin.from("notifications").insert({
      audience: "staff",
      type: "contact_message",
      title: `Nova mensagem de ${parsed.data.name}`,
      message: parsed.data.subject,
      link: "/admin/cms?tab=mensagens",
      metadata: { message_id: data.id },
    });

    return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "Erro ao enviar mensagem." }, { status: 500 });
  }
}

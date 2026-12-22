import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { z } from "zod";

const schema = z.object({
  post_id: z.string().uuid(),
  author_name: z.string().min(2),
  author_email: z.string().email().or(z.literal("")).optional(),
  content: z.string().min(4),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Comentário inválido." }, { status: 400 });
    }

    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminSupabase();
    const { error } = await admin.from("blog_comments").insert({
      post_id: parsed.data.post_id,
      profile_id: user?.id || null,
      author_name: parsed.data.author_name,
      author_email: parsed.data.author_email || user?.email || "",
      content: parsed.data.content,
      status: "pending",
    });

    if (error) throw error;
    return NextResponse.json(
      { ok: true, message: "Comentário enviado para moderação." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Erro ao enviar comentário." }, { status: 500 });
  }
}

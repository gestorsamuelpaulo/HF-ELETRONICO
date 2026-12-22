import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.session_key || !Array.isArray(body.items)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminSupabase();
    await admin.from("cart_backups").upsert(
      {
        session_key: String(body.session_key).slice(0, 120),
        profile_id: user?.id || null,
        email: body.email ? String(body.email).slice(0, 160) : "",
        phone: body.phone ? String(body.phone).slice(0, 40) : "",
        items: body.items.slice(0, 50),
        subtotal: Number(body.subtotal || 0),
        recovered: false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "session_key" }
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

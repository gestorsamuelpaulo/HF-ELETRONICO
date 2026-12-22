import { NextRequest, NextResponse } from "next/server";
import { reviewSchema } from "@/lib/validators";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Avaliação inválida." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminSupabase();
    let isVerified = false;
    if (user) {
      const { data: bought } = await admin
        .from("order_items")
        .select("id, orders!inner(profile_id)")
        .eq("product_id", parsed.data.product_id)
        .eq("orders.profile_id", user.id)
        .limit(1);
      isVerified = Boolean(bought && bought.length > 0);
    }

    const { data, error } = await admin
      .from("reviews")
      .insert({
        product_id: parsed.data.product_id,
        profile_id: user?.id || null,
        customer_name: parsed.data.customer_name,
        customer_email: parsed.data.customer_email || user?.email || "",
        rating: parsed.data.rating,
        title: parsed.data.title || "",
        comment: parsed.data.comment,
        is_verified_purchase: isVerified,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) throw error;

    await admin.from("notifications").insert({
      audience: "staff",
      type: "new_review",
      title: "Nova avaliação de produto pendente",
      message: `${parsed.data.customer_name} avaliou com ${parsed.data.rating}/5 estrelas.`,
      link: "/admin/cms?tab=avaliacoes",
    });

    return NextResponse.json(
      { ok: true, id: data.id, message: "Avaliação enviada e aguarda aprovação editorial." },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Erro ao registar avaliação." }, { status: 500 });
  }
}

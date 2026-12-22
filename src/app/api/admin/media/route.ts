import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp"];
const ALLOWED_BUCKETS = ["products", "banners", "blog", "media"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function GET() {
  const auth = await requireApiPermission(["media.manage", "products.view", "blog.view", "banners.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const { data } = await admin.from("media_assets").select("*").order("created_at", { ascending: false });
  return NextResponse.json({ assets: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission(["media.manage", "products.create", "products.update", "banners.manage", "blog.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "media");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Nenhum ficheiro enviado." }, { status: 400 });
    }
    if (!ALLOWED_BUCKETS.includes(bucket)) {
      return NextResponse.json({ error: "Bucket inválido." }, { status: 400 });
    }
    if (!ALLOWED_MIME.includes(file.type)) {
      return NextResponse.json({ error: "Formato não permitido. Utilize PNG, JPG ou WebP." }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "Tamanho máximo permitido: 5 MB." }, { status: 400 });
    }

    const cleanName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
    const remotePath = `${Date.now()}-${cleanName}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const signatures: Record<string, boolean> = {
      "image/png": buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
      "image/jpeg": buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
      "image/webp": buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP",
    };
    if (!signatures[file.type]) return NextResponse.json({ error: "O conteúdo do ficheiro não corresponde a uma imagem permitida." }, { status: 400 });

    const admin = createAdminSupabase();
    const { error: upErr } = await admin.storage.from(bucket).upload(remotePath, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 400 });

    const { data: urlData } = admin.storage.from(bucket).getPublicUrl(remotePath);
    const publicUrl = urlData.publicUrl;

    const { data: asset, error: dbErr } = await admin
      .from("media_assets")
      .insert({
        file_name: cleanName,
        file_path: `${bucket}/${remotePath}`,
        public_url: publicUrl,
        bucket,
        mime_type: file.type,
        size_bytes: file.size,
        alt_text: cleanName.replace(/\.[^.]+$/, "").replace(/-/g, " "),
        uploaded_by: auth.user.id,
      })
      .select("*")
      .single();

    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });

    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "MEDIA_UPLOADED", entityType: "media", entityId: asset.id, details: { file_name: cleanName, bucket } });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/media error:", err);
    return NextResponse.json({ error: "Erro ao carregar imagem." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("media.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { data: asset } = await admin.from("media_assets").select("*").eq("id", id).maybeSingle();
  if (asset) {
    const objectPath = asset.file_path.replace(`${asset.bucket}/`, "");
    await admin.storage.from(asset.bucket).remove([objectPath]);
    await admin.from("media_assets").delete().eq("id", id);
  }
  return NextResponse.json({ ok: true });
}

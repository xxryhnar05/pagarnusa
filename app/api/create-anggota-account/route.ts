import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { anggota_id, nia, password } = await req.json();

    if (!anggota_id || !nia || !password) {
      return NextResponse.json(
        { message: "anggota_id, NIA, dan password wajib diisi." },
        { status: 400 }
      );
    }

    const cleanNia = String(nia).trim().toUpperCase();
    const internalEmail = `${cleanNia}@pagarnusa.local`;

    const { data: anggota, error: anggotaError } = await supabaseAdmin
      .from("anggota")
      .select("id, nama, nia, user_id")
      .eq("id", anggota_id)
      .single();

    if (anggotaError || !anggota) {
      return NextResponse.json(
        { message: "Data anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    if (anggota.user_id) {
      return NextResponse.json(
        { message: "Anggota ini sudah memiliki akun login." },
        { status: 400 }
      );
    }

    if (!anggota.nia) {
      const { error: updateNiaError } = await supabaseAdmin
        .from("anggota")
        .update({ nia: cleanNia })
        .eq("id", anggota_id);

      if (updateNiaError) {
        return NextResponse.json(
          { message: "Gagal menyimpan NIA anggota." },
          { status: 400 }
        );
      }
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: internalEmail,
        password,
        email_confirm: true,
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        { message: authError?.message || "Gagal membuat akun Auth." },
        { status: 400 }
      );
    }

    const userId = authData.user.id;

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: userId,
        role: "anggota",
      });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);

      return NextResponse.json(
        { message: "Gagal membuat profile role anggota." },
        { status: 400 }
      );
    }

    const { error: updateAnggotaError } = await supabaseAdmin
      .from("anggota")
      .update({
        user_id: userId,
        nia: cleanNia,
      })
      .eq("id", anggota_id);

    if (updateAnggotaError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);

      return NextResponse.json(
        { message: "Gagal menghubungkan akun ke data anggota." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Akun anggota berhasil dibuat.",
      user_id: userId,
      nia: cleanNia,
    });
  } catch {
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
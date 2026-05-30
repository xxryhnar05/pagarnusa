import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { pelatih_id, kode_pelatih, password } = await req.json();

    if (!pelatih_id || !kode_pelatih || !password) {
      return NextResponse.json(
        { message: "pelatih_id, kode_pelatih, dan password wajib diisi." },
        { status: 400 }
      );
    }

    const cleanKode = String(kode_pelatih).trim().toUpperCase();
    const internalEmail = `${cleanKode}@pagarnusa.local`;

    const { data: pelatih, error: pelatihError } = await supabaseAdmin
      .from("pelatih")
      .select("id, nama, kode_pelatih, user_id")
      .eq("id", pelatih_id)
      .single();

    if (pelatihError || !pelatih) {
      return NextResponse.json(
        { message: "Data pelatih tidak ditemukan." },
        { status: 404 }
      );
    }

    if (pelatih.user_id) {
      return NextResponse.json(
        { message: "Pelatih ini sudah memiliki akun login." },
        { status: 400 }
      );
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
        role: "pelatih",
      });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);

      return NextResponse.json(
        { message: "Gagal membuat profile role pelatih." },
        { status: 400 }
      );
    }

    const { error: updatePelatihError } = await supabaseAdmin
      .from("pelatih")
      .update({
        user_id: userId,
        kode_pelatih: cleanKode,
      })
      .eq("id", pelatih_id);

    if (updatePelatihError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);

      return NextResponse.json(
        { message: "Gagal menghubungkan akun ke data pelatih." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Akun pelatih berhasil dibuat.",
      user_id: userId,
      kode_pelatih: cleanKode,
    });
  } catch {
    return NextResponse.json(
      { message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Anggota = {
  id: string;
  nama: string;
  nia: string;
  nik: string;
  tingkatan: string;
  alamat: string;
  alamat_pondok: string;
  no_hp: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  foto?: string;
  status: string;
  tanggal_masuk?: string;
};

type Absensi = {
  id: string;
  status: string;
  created_at: string;
  jadwal_latihan: {
    hari: string;
    jam: string;
    lokasi: string;
  } | null;
};

function BatikOrnament() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-[#04130f]" />
      <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_20px_20px,rgba(215,180,106,0.8)_2px,transparent_3px)] bg-[size:46px_46px]" />
      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(135deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%),linear-gradient(45deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%)] bg-[size:100px_100px]" />
      <div className="absolute -top-40 -left-32 w-[420px] md:w-[520px] h-[420px] md:h-[520px] bg-emerald-500/15 rounded-full blur-[120px] md:blur-[140px]" />
      <div className="absolute top-[30%] -right-40 w-[420px] md:w-[600px] h-[420px] md:h-[600px] bg-[#d7b46a]/10 rounded-full blur-[130px] md:blur-[160px]" />
      <div className="absolute bottom-0 left-1/4 w-[360px] md:w-[500px] h-[360px] md:h-[500px] bg-green-900/20 rounded-full blur-[130px] md:blur-[160px]" />
    </div>
  );
}

export default function DashboardAnggota() {
  const router = useRouter();

  const [anggota, setAnggota] = useState<Anggota | null>(null);
  const [absensi, setAbsensi] = useState<Absensi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser();
  }, []);

  async function getUser() {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("anggota")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error || !data) {
      setLoading(false);
      return;
    }

    setAnggota(data);

    const { data: absensiData } = await supabase
      .from("absensi_anggota")
      .select(
        `
        *,
        jadwal_latihan (
          hari,
          jam,
          lokasi
        )
      `,
      )
      .eq("anggota_id", data.id)
      .order("created_at", { ascending: false });

    setAbsensi(absensiData || []);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  function formatTanggal(tanggal?: string | null) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function badgeStatus(status?: string) {
    const s = status?.toLowerCase();

    if (s === "hadir" || s === "aktif") {
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
    }

    if (s === "izin") {
      return "bg-[#d7b46a]/10 text-[#d7b46a] border-[#d7b46a]/20";
    }

    if (s === "sakit") {
      return "bg-blue-500/10 text-blue-300 border-blue-500/20";
    }

    if (s === "alpha" || s === "nonaktif") {
      return "bg-red-500/10 text-red-300 border-red-500/20";
    }

    return "bg-white/10 text-emerald-100/45 border-white/10";
  }

  const totalHadir = absensi.filter(
    (item) => item.status?.toLowerCase() === "hadir",
  ).length;

  const totalIzin = absensi.filter(
    (item) => item.status?.toLowerCase() === "izin",
  ).length;

  const totalSakit = absensi.filter(
    (item) => item.status?.toLowerCase() === "sakit",
  ).length;

  const totalAlpha = absensi.filter(
    (item) => item.status?.toLowerCase() === "alpha",
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen text-white relative overflow-hidden flex flex-col gap-4 items-center justify-center px-4">
        <BatikOrnament />
        <div className="relative z-10 w-11 h-11 md:w-12 md:h-12 border-4 border-[#d7b46a]/20 border-t-[#d7b46a] rounded-full animate-spin" />
        <p className="relative z-10 text-emerald-100/50 text-sm text-center">
          Memuat dashboard anggota...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-5 md:px-6 py-5 md:py-8">
        {/* Header Compact */}
        <section className="grid xl:grid-cols-[1fr_260px] gap-3 md:gap-4 mb-5 md:mb-6">
          <div className="bg-[#06261f]/80 border border-[#d7b46a]/15 rounded-2xl md:rounded-3xl p-4 md:p-6 backdrop-blur-xl shadow-xl shadow-black/20">
            <div className="flex items-start sm:items-center gap-3 md:gap-4">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl overflow-hidden bg-[#d7b46a]/15 border border-[#d7b46a]/20 flex items-center justify-center shrink-0">
                {anggota?.foto ? (
                  <img
                    src={anggota.foto}
                    alt={anggota.nama}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-[#d7b46a] text-lg md:text-xl font-black">
                    {anggota?.nama?.charAt(0) || "A"}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-emerald-100/45 text-[10px] md:text-xs uppercase tracking-widest">
                  Dashboard Anggota
                </p>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-black mt-1 leading-tight">
                  Selamat Datang,
                  <span className="block sm:inline text-[#d7b46a]">
                    {" "}
                    {anggota?.nama || "Anggota"}
                  </span>
                </h1>

                <p className="text-xs md:text-sm text-emerald-100/55 mt-2 max-w-2xl leading-relaxed">
                  Pantau biodata pribadi dan riwayat presensi latihan Pagar Nusa
                  Rayon Annuqayah.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#d7b46a]/10 to-[#06261f] border border-[#d7b46a]/15 rounded-2xl md:rounded-3xl p-4 md:p-5 backdrop-blur-xl shadow-xl shadow-black/20 flex flex-col sm:flex-row xl:flex-col sm:items-center xl:items-stretch justify-between gap-4">
            <div>
              <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-widest">
                Akun
              </p>
              <h2 className="font-black text-base md:text-lg mt-1 md:mt-2">
                Portal Anggota
              </h2>
              <p className="text-xs text-emerald-100/50 mt-1 md:mt-2">
                Akses sistem informasi dan data anggota.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="w-full sm:w-auto xl:w-full bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-300 hover:text-white px-5 py-2.5 rounded-xl font-bold transition text-sm"
            >
              Logout
            </button>
          </div>
        </section>

        {/* Mini Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          {[
            ["Status", anggota?.status || "-"],
            ["Tingkatan", anggota?.tingkatan || "-"],
            ["Hadir", totalHadir],
            ["Alpha", totalAlpha],
          ].map(([label, value]) => (
            <div
              key={label}
              className="bg-[#06261f]/70 rounded-2xl border border-[#d7b46a]/10 p-4 md:p-5 shadow-xl shadow-black/10"
            >
              <p className="text-[11px] md:text-xs text-emerald-100/40">
                {label}
              </p>
              <h3 className="text-lg md:text-xl font-black text-[#d7b46a] mt-2 capitalize break-words">
                {value}
              </h3>
            </div>
          ))}
        </section>

        {/* Profile + Biodata */}
        <section className="grid xl:grid-cols-12 gap-4 md:gap-5 mb-6 md:mb-8 items-stretch">
          {/* Foto Card */}
          <div className="xl:col-span-4 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden border border-[#d7b46a]/15 bg-[#06261f]/75 shadow-xl shadow-black/20 backdrop-blur-xl">
            <div className="relative h-[420px] sm:h-[520px] xl:h-full xl:min-h-[620px]">
              {anggota?.foto ? (
                <img
                  src={anggota.foto}
                  alt={anggota.nama}
                  className="absolute inset-0 w-full h-full object-cover object-[center_18%]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#d7b46a]/80 to-emerald-900 flex items-center justify-center text-7xl md:text-8xl font-black text-[#06261f]/50">
                  {anggota?.nama?.charAt(0) || "A"}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#04130f] via-[#04130f]/30 to-transparent" />

              <div className="absolute top-4 right-4 md:top-5 md:right-5">
                <span
                  className={`border px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-xs font-bold uppercase backdrop-blur-xl ${badgeStatus(
                    anggota?.status,
                  )}`}
                >
                  {anggota?.status || "-"}
                </span>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                <p className="text-[#d7b46a] text-[10px] md:text-xs uppercase tracking-widest font-bold">
                  Anggota Rayon
                </p>
                <h2 className="text-2xl sm:text-3xl font-black mt-2 leading-tight">
                  {anggota?.nama || "-"}
                </h2>
                <p className="text-emerald-100/70 mt-2 text-sm md:text-base">
                  {anggota?.tingkatan || "Tingkatan belum diisi"}
                </p>
              </div>
            </div>
          </div>

          {/* Biodata */}
          <div className="xl:col-span-8 rounded-[1.5rem] md:rounded-[2rem] border border-[#d7b46a]/15 bg-[#06261f]/75 p-4 sm:p-5 md:p-8 shadow-xl shadow-black/20 backdrop-blur-xl">
            <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.25em]">
              Biodata Anggota
            </p>

            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black mt-3 md:mt-4 mb-5 md:mb-8 leading-tight">
              Informasi Lengkap
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {[
                ["Nama Lengkap", anggota?.nama],
                ["NIK", anggota?.nik],
                ["NIA", anggota?.nia],
                ["Tingkatan", anggota?.tingkatan],
                ["No HP", anggota?.no_hp],
                ["Tempat Lahir", anggota?.tempat_lahir],
                ["Tanggal Lahir", formatTanggal(anggota?.tanggal_lahir)],
                ["Status", anggota?.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition"
                >
                  <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    {label}
                  </p>

                  <h3 className="text-base md:text-lg font-bold mt-2 md:mt-3 text-emerald-50 break-words capitalize">
                    {value || "-"}
                  </h3>
                </div>
              ))}

              <div className="md:col-span-2 bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition">
                <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  Alamat Rumah
                </p>

                <h3 className="text-base md:text-lg font-medium mt-2 md:mt-3 text-emerald-50 leading-relaxed">
                  {anggota?.alamat || "-"}
                </h3>
              </div>

              <div className="md:col-span-2 bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition">
                <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  Alamat Pondok
                </p>

                <h3 className="text-base md:text-lg font-medium mt-2 md:mt-3 text-emerald-50 leading-relaxed">
                  {anggota?.alamat_pondok || "-"}
                </h3>
              </div>
            </div>
          </div>
        </section>

        {/* Absensi Timeline */}
        <section className="rounded-[1.5rem] md:rounded-[2rem] border border-[#d7b46a]/15 bg-[#06261f]/75 overflow-hidden shadow-xl shadow-black/20 backdrop-blur-xl">
          <div className="p-4 sm:p-5 md:p-8 border-b border-[#d7b46a]/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.25em]">
                Aktivitas Latihan
              </p>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black mt-2">
                Riwayat Presensi
              </h2>
            </div>

            <span className="bg-[#d7b46a]/10 border border-[#d7b46a]/20 text-[#d7b46a] px-4 py-2 rounded-2xl text-xs md:text-sm font-bold w-fit">
              {absensi.length} Data Presensi
            </span>
          </div>

          <div className="p-4 md:p-6">
            {absensi.length === 0 ? (
              <div className="p-8 md:p-14 text-center">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#d7b46a]/10 flex items-center justify-center mx-auto mb-5">
                  <span className="text-[#d7b46a] text-xl md:text-2xl">✓</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold">
                  Belum Ada Riwayat Presensi
                </h3>
                <p className="text-emerald-100/45 mt-2 text-sm md:text-base">
                  Data kehadiran latihan akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {absensi.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl md:rounded-3xl p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-5 hover:border-[#d7b46a]/30 transition"
                  >
                    <div>
                      <h3 className="font-black text-base md:text-lg">
                        {item.jadwal_latihan?.hari || "-"}
                      </h3>
                      <p className="text-emerald-100/50 text-xs md:text-sm mt-1">
                        {item.jadwal_latihan?.jam || "-"} •{" "}
                        {item.jadwal_latihan?.lokasi || "-"}
                      </p>
                      <p className="text-emerald-100/35 text-xs mt-1">
                        {formatTanggal(item.created_at)}
                      </p>
                    </div>

                    <span
                      className={`border px-4 py-2 rounded-2xl text-[10px] md:text-xs font-bold uppercase tracking-wide w-fit ${badgeStatus(
                        item.status,
                      )}`}
                    >
                      {item.status || "-"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
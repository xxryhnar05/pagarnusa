"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Pelatih = {
  id: string;
  kode_pelatih: string;
  nik: string;
  nama: string;
  email: string;
  no_hp: string;
  alamat: string;
  alamat_pondok: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  tingkatan: string;
  spesialisasi: string;
  jabatan: string;
  status: string;
  foto?: string;
};

type Jadwal = {
  id: string;
  hari: string;
  tanggal: string;
  jam: string;
  lokasi: string;
};

type Pengumuman = {
  id: string;
  judul: string;
  isi: string;
  gambar?: string;
  tanggal: string;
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

export default function DashboardPelatih() {
  const router = useRouter();

  const [pelatih, setPelatih] = useState<Pelatih | null>(null);
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [pengumuman, setPengumuman] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data: pelatihData } = await supabase
      .from("pelatih")
      .select("*")
      .eq("user_id", user.id)
      .single();

    setPelatih(pelatihData);

    const { data: jadwalData } = await supabase
      .from("jadwal_latihan")
      .select("*")
      .order("tanggal", { ascending: true });

    setJadwal(jadwalData || []);

    const { data: pengumumanData } = await supabase
      .from("pengumuman")
      .select("*")
      .order("tanggal", { ascending: false })
      .limit(3);

    setPengumuman(pengumumanData || []);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  function formatTanggal(tanggal?: string) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen text-white relative overflow-hidden flex items-center justify-center px-4">
        <BatikOrnament />
        <div className="relative z-10 bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] px-6 md:px-8 py-5 md:py-6 text-emerald-100/60 text-sm">
          Memuat dashboard pelatih...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-5 md:px-6 py-5 md:py-8">
        {/* Header */}
        <section className="grid xl:grid-cols-[1fr_260px] gap-3 md:gap-4 mb-5 md:mb-6">
          <div className="bg-[#06261f]/80 border border-[#d7b46a]/15 rounded-2xl md:rounded-3xl p-4 md:p-6 backdrop-blur-xl shadow-xl shadow-black/20">
            <div className="flex items-start sm:items-center gap-3 md:gap-4">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl overflow-hidden bg-[#d7b46a]/15 border border-[#d7b46a]/20 flex items-center justify-center shrink-0">
                {pelatih?.foto ? (
                  <img
                    src={pelatih.foto}
                    alt={pelatih.nama}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-[#d7b46a] text-lg md:text-xl font-black">
                    {pelatih?.nama?.charAt(0) || "P"}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-emerald-100/45 text-[10px] md:text-xs uppercase tracking-widest">
                  Dashboard Pelatih
                </p>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-black mt-1 leading-tight">
                  Selamat Datang,
                  <span className="block sm:inline text-[#d7b46a]">
                    {" "}
                    {pelatih?.nama || "Pelatih"}
                  </span>
                </h1>

                <p className="text-xs md:text-sm text-emerald-100/55 mt-2 max-w-2xl leading-relaxed">
                  Kelola aktivitas latihan dan pantau informasi terbaru Rayon
                  Annuqayah.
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
                Portal Pelatih
              </h2>
              <p className="text-xs text-emerald-100/50 mt-1 md:mt-2">
                Akses sistem informasi dan data pelatih.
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
            ["Status", pelatih?.status || "-"],
            ["Tingkatan", pelatih?.tingkatan || "-"],
            ["Jadwal", jadwal.length],
            ["Pengumuman", pengumuman.length],
          ].map(([label, value]) => (
            <div
              key={label}
              className="bg-[#06261f]/70 rounded-2xl border border-[#d7b46a]/10 p-4 md:p-5 shadow-xl shadow-black/10"
            >
              <p className="text-[11px] md:text-xs text-emerald-100/40">
                {label}
              </p>
              <h3 className="text-lg md:text-xl font-black text-[#d7b46a] mt-2 break-words">
                {value}
              </h3>
            </div>
          ))}
        </section>

        {/* Profil + Biodata */}
        <section className="grid xl:grid-cols-12 gap-4 md:gap-5 mb-6 md:mb-8 items-stretch">
          {/* Foto Pelatih */}
          <div className="xl:col-span-4 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden border border-[#d7b46a]/15 bg-[#06261f]/75 shadow-xl shadow-black/20 backdrop-blur-xl">
            <div className="relative h-[420px] sm:h-[520px] xl:h-full xl:min-h-[560px]">
              {pelatih?.foto ? (
                <img
                  src={pelatih.foto}
                  alt={pelatih.nama}
                  className="absolute inset-0 w-full h-full object-cover object-[center_18%]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#d7b46a]/80 to-emerald-900 flex items-center justify-center text-7xl md:text-8xl font-black text-[#06261f]/50">
                  {pelatih?.nama?.charAt(0) || "P"}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#04130f] via-[#04130f]/35 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7">
                <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  Pelatih Pagar Nusa
                </p>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mt-2 leading-tight">
                  {pelatih?.nama || "-"}
                </h2>

                <p className="text-emerald-100/70 mt-2 text-sm md:text-lg">
                  {pelatih?.tingkatan || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Biodata */}
          <div className="xl:col-span-8 rounded-[1.5rem] md:rounded-[2rem] border border-[#d7b46a]/15 bg-[#06261f]/75 p-4 sm:p-5 md:p-8 shadow-xl shadow-black/20 backdrop-blur-xl overflow-hidden">
            <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.35em]">
              Biodata Pelatih
            </p>

            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black mt-3 md:mt-4 mb-5 md:mb-8 leading-tight">
              Informasi Lengkap
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {[
                ["Kode Pelatih", pelatih?.kode_pelatih],
                ["NIK", pelatih?.nik],
                ["Nama Lengkap", pelatih?.nama],
                ["No HP", pelatih?.no_hp],
                ["Tempat Lahir", pelatih?.tempat_lahir],
                ["Tanggal Lahir", formatTanggal(pelatih?.tanggal_lahir)],
                ["Tingkatan", pelatih?.tingkatan],
                ["Spesialisasi", pelatih?.spesialisasi],
                ["Jabatan", pelatih?.jabatan],
                ["Status", pelatih?.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition"
                >
                  <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    {label}
                  </p>

                  <h3 className="text-base md:text-lg font-bold mt-2 md:mt-3 text-emerald-50 break-words">
                    {value || "-"}
                  </h3>
                </div>
              ))}

              <div className="md:col-span-2 bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition">
                <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  Alamat Rumah
                </p>

                <h3 className="text-base md:text-lg font-medium mt-2 md:mt-3 text-emerald-50 leading-relaxed">
                  {pelatih?.alamat || "-"}
                </h3>
              </div>

              <div className="md:col-span-2 bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 md:p-5 hover:border-[#d7b46a]/35 transition">
                <p className="text-emerald-100/40 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  Alamat Pondok
                </p>

                <h3 className="text-base md:text-lg font-medium mt-2 md:mt-3 text-emerald-50 leading-relaxed">
                  {pelatih?.alamat_pondok || "-"}
                </h3>
              </div>
            </div>
          </div>
        </section>

        {/* Jadwal + Pengumuman */}
        <section className="grid lg:grid-cols-2 gap-4 md:gap-5">
          <div className="rounded-[1.5rem] md:rounded-[2rem] border border-[#d7b46a]/15 bg-[#06261f]/75 p-4 sm:p-5 md:p-6 shadow-xl shadow-black/20 backdrop-blur-xl">
            <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.25em]">
              Jadwal Latihan
            </p>

            <h2 className="text-xl sm:text-2xl font-black mt-2 md:mt-3 mb-4 md:mb-5">
              Jadwal Terbaru
            </h2>

            <div className="space-y-3">
              {jadwal.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-4 hover:border-[#d7b46a]/35 transition"
                >
                  <p className="text-[#d7b46a] font-bold uppercase tracking-widest text-[10px] md:text-xs">
                    {item.hari}
                  </p>

                  <h3 className="text-base md:text-lg font-black mt-2">
                    {formatTanggal(item.tanggal)} • {item.jam}
                  </h3>

                  <p className="text-emerald-100/50 mt-2 text-xs md:text-sm">
                    {item.lokasi}
                  </p>
                </div>
              ))}

              {jadwal.length === 0 && (
                <div className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-5 md:p-6 text-emerald-100/45 text-sm">
                  Belum ada jadwal latihan.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[1.5rem] md:rounded-[2rem] border border-[#d7b46a]/15 bg-[#06261f]/75 p-4 sm:p-5 md:p-6 shadow-xl shadow-black/20 backdrop-blur-xl">
            <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.25em]">
              Pengumuman
            </p>

            <h2 className="text-xl sm:text-2xl font-black mt-2 md:mt-3 mb-4 md:mb-5">
              Pengumuman Terbaru
            </h2>

            <div className="space-y-3">
              {pengumuman.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl overflow-hidden hover:border-[#d7b46a]/35 transition"
                >
                  {item.gambar && (
                    <img
                      src={item.gambar}
                      alt={item.judul}
                      className="w-full h-32 md:h-36 object-cover border-b border-[#d7b46a]/10"
                    />
                  )}

                  <div className="p-4">
                    <p className="text-xs text-[#d7b46a] mb-2">
                      {formatTanggal(item.tanggal)}
                    </p>

                    <h3 className="font-black text-base md:text-lg">
                      {item.judul}
                    </h3>

                    <p className="text-emerald-100/50 text-xs md:text-sm mt-2 line-clamp-3 leading-relaxed">
                      {item.isi}
                    </p>
                  </div>
                </div>
              ))}

              {pengumuman.length === 0 && (
                <div className="bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl p-5 md:p-6 text-emerald-100/45 text-sm">
                  Belum ada pengumuman.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
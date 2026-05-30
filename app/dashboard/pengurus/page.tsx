"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function BatikOrnament() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-[#04130f]" />
      <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_20px_20px,rgba(215,180,106,0.8)_2px,transparent_3px)] bg-[size:46px_46px]" />
      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(135deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%),linear-gradient(45deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%)] bg-[size:100px_100px]" />
      <div className="absolute -top-40 -left-32 w-[520px] h-[520px] bg-emerald-500/15 rounded-full blur-[140px]" />
      <div className="absolute top-[30%] -right-40 w-[600px] h-[600px] bg-[#d7b46a]/10 rounded-full blur-[160px]" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-green-900/20 rounded-full blur-[160px]" />
    </div>
  );
}

export default function DashboardPengurus() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    anggota: 0,
    pelatih: 0,
    pengumuman: 0,
    jadwal: 0,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "pengurus") {
      router.push("/login");
      return;
    }

    await getDashboardData();
    setCheckingAuth(false);
  }

  async function getDashboardData() {
    setLoading(true);

    try {
      const [anggotaResult, pelatihResult, pengumumanResult, jadwalResult] =
        await Promise.all([
          supabase.from("anggota").select("*", { count: "exact", head: true }),
          supabase.from("pelatih").select("*", { count: "exact", head: true }),
          supabase.from("pengumuman").select("*", {
            count: "exact",
            head: true,
          }),
          supabase.from("jadwal_latihan").select("*", {
            count: "exact",
            head: true,
          }),
        ]);

      setStats({
        anggota: anggotaResult.count || 0,
        pelatih: pelatihResult.count || 0,
        pengumuman: pengumumanResult.count || 0,
        jadwal: jadwalResult.count || 0,
      });
    } catch (error) {
      console.error("Error dashboard:", error);
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const statsCards = [
    {
      title: "Total Anggota",
      value: stats.anggota,
      desc: "Data anggota aktif rayon",
    },
    {
      title: "Total Pelatih",
      value: stats.pelatih,
      desc: "Data pelatih terdaftar",
    },
    {
      title: "Pengumuman",
      value: stats.pengumuman,
      desc: "Informasi yang dipublikasi",
    },
    {
      title: "Sesi Latihan",
      value: stats.jadwal,
      desc: "Agenda latihan tersimpan",
    },
  ];

  const menuItems = [
    {
      title: "Kelola Data Anggota",
      desc: "Tambah, ubah, verifikasi, dan kelola data anggota Pagar Nusa Rayon Annuqayah.",
      href: "/dashboard/pengurus/anggota",
      label: "Akses Database",
      span: "md:col-span-2",
    },
    {
      title: "Data Pelatih",
      desc: "Kelola profil pelatih, struktur kepelatihan, dan data pendamping latihan.",
      href: "/dashboard/pengurus/pelatih",
      label: "Buka Data",
      span: "",
    },
    {
      title: "Pengumuman",
      desc: "Publikasikan informasi, agenda, instruksi, dan berita resmi untuk anggota rayon.",
      href: "/dashboard/pengurus/pengumuman",
      label: "Tulis Rilis",
      span: "",
    },
    {
      title: "Jadwal Latihan",
      desc: "Atur jadwal latihan rutin, lokasi kegiatan, waktu latihan, dan pelatih yang bertugas.",
      href: "/dashboard/pengurus/jadwal",
      label: "Atur Jadwal",
      span: "md:col-span-2",
    },
    {
      title: "Galeri Kegiatan",
      desc: "Kelola dokumentasi foto kegiatan, latihan, event, perlombaan, dan agenda resmi rayon.",
      href: "/dashboard/pengurus/galeri",
      label: "Buka Galeri",
      span: "md:col-span-3",
    },
  ];

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-[#04130f] text-white flex items-center justify-center">
        <p className="text-[#d7b46a] font-bold">
          Memeriksa akses pengurus...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden font-sans antialiased">
      <BatikOrnament />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 px-4 md:px-6 py-4">
        <div className="max-w-7xl mx-auto bg-[#06261f]/75 backdrop-blur-2xl border border-[#d7b46a]/20 rounded-3xl px-5 md:px-6 py-3 flex items-center justify-between shadow-2xl shadow-black/30">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl overflow-hidden border border-[#d7b46a]/25 bg-white/5 flex items-center justify-center p-1.5">
              <img
                src="/logo-pagarnusa.png"
                alt="Logo Pagar Nusa"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h1 className="font-black text-sm md:text-base tracking-wide">
                MANAGEMENT PORTAL
              </h1>
              <p className="text-[10px] text-[#d7b46a] font-bold tracking-widest uppercase">
                Pengurus Rayon
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="bg-white/[0.04] hover:bg-[#d7b46a] border border-[#d7b46a]/20 px-4 py-2.5 rounded-2xl text-xs font-black transition-all text-emerald-100 hover:text-[#06261f]"
            >
              Beranda Utama
            </button>

            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500 border border-red-500/20 px-4 py-2.5 rounded-2xl text-xs font-black transition-all text-red-400 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto pt-32 pb-16 px-5 md:px-6 relative z-10">
        {/* Header */}
        <section className="mb-10 grid lg:grid-cols-[1.2fr_0.8fr] gap-6 items-stretch">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2.5rem] p-7 md:p-10 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#d7b46a] animate-pulse" />
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Sistem Aktif
              </p>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Assalamu&apos;alaikum,
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                Pengurus Rayon
              </span>
            </h1>

            <p className="text-emerald-100/60 mt-5 text-sm md:text-base max-w-2xl leading-relaxed">
              Selamat datang kembali. Silakan pantau statistik terkini dan
              kelola operasional administrasi Pagar Nusa Rayon Annuqayah.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[2.5rem] p-7 md:p-8 shadow-2xl shadow-black/20 flex flex-col justify-between">
            <div>
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Ringkasan
              </p>
              <h2 className="text-2xl font-black mt-4">
                Portal Manajemen Rayon
              </h2>
              <p className="text-emerald-100/55 text-sm mt-3 leading-relaxed">
                Kelola data anggota, pelatih, pengumuman, jadwal latihan, dan
                dokumentasi kegiatan dalam satu dashboard.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                <p className="text-2xl font-black text-[#d7b46a]">
                  {loading ? "-" : stats.anggota + stats.pelatih}
                </p>
                <p className="text-xs text-emerald-100/45 mt-1">SDM Rayon</p>
              </div>

              <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                <p className="text-2xl font-black text-[#d7b46a]">
                  {loading ? "-" : stats.pengumuman + stats.jadwal}
                </p>
                <p className="text-xs text-emerald-100/45 mt-1">
                  Agenda & Info
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Statistik */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-8">
          {statsCards.map((item) => (
            <div
              key={item.title}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 md:p-6 hover:border-[#d7b46a]/45 transition-all duration-300 shadow-xl shadow-black/15 backdrop-blur-xl"
            >
              {loading ? (
                <div className="h-9 w-16 bg-white/10 animate-pulse rounded-xl mb-2" />
              ) : (
                <p className="text-3xl md:text-4xl font-black text-[#d7b46a]">
                  {item.value}
                </p>
              )}

              <h2 className="text-sm font-black mt-2">{item.title}</h2>
              <p className="text-xs text-emerald-100/45 mt-1 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Menu Kelola */}
        <section>
          <div className="mb-5 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div>
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Menu Pengelolaan
              </p>
              <h2 className="text-2xl md:text-3xl font-black mt-2">
                Kelola Operasional Rayon
              </h2>
            </div>

            <p className="text-emerald-100/45 text-sm max-w-md">
              Pilih menu sesuai kebutuhan administrasi dan publikasi kegiatan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {menuItems.map((item) => (
              <button
                key={item.title}
                onClick={() => router.push(item.href)}
                className={`${item.span} group bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 md:p-7 text-left hover:border-[#d7b46a]/45 transition-all duration-300 shadow-xl shadow-black/15 backdrop-blur-xl relative overflow-hidden`}
              >
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-[#d7b46a]/5 rounded-full blur-3xl group-hover:bg-[#d7b46a]/10 transition-all" />

                <div className="relative z-10">
                  <h3 className="text-xl md:text-2xl font-black group-hover:text-[#d7b46a] transition">
                    {item.title}
                  </h3>

                  <p className="text-emerald-100/50 text-sm leading-relaxed mt-3 max-w-xl">
                    {item.desc}
                  </p>

                  <div className="mt-7 inline-flex items-center gap-2 bg-[#d7b46a]/10 border border-[#d7b46a]/20 text-[#d7b46a] px-4 py-2 rounded-2xl text-xs font-black group-hover:bg-[#d7b46a] group-hover:text-[#06261f] transition-all">
                    {item.label}
                    <span>→</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
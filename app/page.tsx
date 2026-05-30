"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { FaWhatsapp, FaInstagram, FaTiktok } from "react-icons/fa";

type Pengumuman = {
  id: string;
  judul: string;
  isi: string;
  gambar: string | null;
  tanggal?: string | null;
  created_at?: string | null;
};

type Galeri = {
  id: string;
  judul: string;
  deskripsi: string | null;
  gambar: string | null;
  tanggal?: string | null;
  created_at?: string | null;
};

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

function SectionTitle({
  label,
  title,
  desc,
}: {
  label: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="text-center mb-10 md:mb-12 px-2">
      <p className="text-[#d7b46a] text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] md:tracking-[0.28em]">
        {label}
      </p>

      <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mt-4 tracking-tight leading-tight">
        {title}
      </h2>

      {desc && (
        <p className="text-emerald-100/55 mt-4 max-w-2xl mx-auto leading-relaxed text-sm sm:text-base">
          {desc}
        </p>
      )}
    </div>
  );
}

export default function Home() {
  const [pengumuman, setPengumuman] = useState<Pengumuman[]>([]);
  const [galeri, setGaleri] = useState<Galeri[]>([]);
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    getPengumuman();
    getGaleri();
  }, []);

  async function getPengumuman() {
    const { data, error } = await supabase
      .from("pengumuman")
      .select("*")
      .order("tanggal", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Error pengumuman:", error.message);
      return;
    }

    setPengumuman(data || []);
  }

  async function getGaleri() {
    const { data, error } = await supabase
      .from("galeri")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(4);

    if (error) {
      console.error("Error galeri:", error.message);
      return;
    }

    setGaleri(data || []);
  }

  function formatTanggal(tanggal?: string | null) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const navItems = [
    ["Beranda", "#beranda"],
    ["Profil", "#profil"],
    ["Informasi", "#informasi"],
    ["Jadwal", "#jadwal"],
    ["Galeri", "#galeri"],
  ];

  return (
    <main className="relative min-h-screen text-white overflow-hidden">
      <BatikOrnament />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 px-3 sm:px-4 md:px-6 py-3 md:py-4">
        <div className="max-w-7xl mx-auto bg-[#06261f]/85 backdrop-blur-2xl border border-[#d7b46a]/20 rounded-2xl md:rounded-3xl px-4 md:px-6 py-3 shadow-2xl shadow-black/30">
          <div className="flex items-center justify-between gap-3">
            <a href="#beranda" className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl overflow-hidden border border-[#d7b46a]/25 bg-white/5 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src="/logo-pagarnusa.png"
                  alt="Logo Pagar Nusa"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <h1 className="text-sm md:text-lg font-black leading-none tracking-wide truncate">
                  PAGAR NUSA
                </h1>
                <p className="text-[9px] md:text-[10px] text-[#d7b46a] tracking-widest uppercase truncate">
                  Rayon Annuqayah
                </p>
              </div>
            </a>

            <ul className="hidden lg:flex gap-7 font-medium text-sm text-emerald-100/70">
              {navItems.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-[#d7b46a] transition">
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] px-4 md:px-5 py-2 md:py-2.5 rounded-xl md:rounded-2xl font-black transition text-xs md:text-sm shadow-lg shadow-[#d7b46a]/10"
              >
                Login
              </Link>

              <button
                onClick={() => setOpenMenu(!openMenu)}
                className="lg:hidden w-10 h-10 rounded-xl border border-[#d7b46a]/20 bg-white/[0.04] flex items-center justify-center text-[#d7b46a] font-black"
              >
                {openMenu ? "✕" : "☰"}
              </button>
            </div>
          </div>

          {openMenu && (
            <div className="lg:hidden mt-4 pt-4 border-t border-[#d7b46a]/10">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {navItems.map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setOpenMenu(false)}
                    className="text-center bg-white/[0.04] hover:bg-[#d7b46a]/10 border border-[#d7b46a]/10 hover:border-[#d7b46a]/30 text-emerald-100/70 hover:text-[#d7b46a] px-3 py-3 rounded-xl text-xs font-bold transition"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section
        id="beranda"
        className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6"
      >
        <div className="max-w-5xl mx-auto pt-36 md:pt-32 pb-16 md:pb-20 text-center">
          <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-4 sm:px-5 py-2 mb-6 md:mb-7">
            <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
            <p className="text-[#d7b46a] text-[10px] sm:text-xs font-bold tracking-[0.18em] sm:tracking-[0.25em] uppercase">
              Pencak Silat Nahdlatul Ulama
            </p>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black leading-[1.05] tracking-tight">
            Pagar Nusa
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
              Rayon Annuqayah
            </span>
          </h1>

          <p className="mt-6 md:mt-7 text-sm sm:text-base md:text-lg text-emerald-100/65 max-w-2xl mx-auto leading-relaxed">
            Portal resmi untuk informasi kegiatan, pengumuman, jadwal latihan,
            dan dokumentasi Pagar Nusa Rayon Annuqayah.
          </p>

          <div className="mt-8 md:mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="#profil"
              className="w-full sm:w-auto bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] px-8 py-4 rounded-2xl font-black transition shadow-xl shadow-[#d7b46a]/10"
            >
              Lihat Profil
            </a>

            <a
              href="#informasi"
              className="w-full sm:w-auto bg-white/[0.04] hover:bg-white/[0.08] border border-[#d7b46a]/20 px-8 py-4 rounded-2xl font-bold transition text-emerald-50"
            >
              Informasi Kegiatan
            </a>
          </div>
        </div>
      </section>

      {/* Profil */}
      <section id="profil" className="relative z-10 py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-6 md:gap-8 items-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-[#d7b46a]/15 blur-3xl rounded-[2rem] md:rounded-[2.5rem]" />
            <div className="relative overflow-hidden rounded-[2rem] md:rounded-[2.5rem] border border-[#d7b46a]/20 bg-white/[0.03]">
              <img
                src="/profil-pagarnusa.jpg"
                alt="Pagar Nusa Rayon Annuqayah"
                className="w-full h-[320px] sm:h-[420px] md:h-[500px] lg:h-[540px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#04130f] via-[#04130f]/25 to-transparent" />

              <div className="absolute bottom-0 left-0 p-5 sm:p-8">
                <p className="text-[#d7b46a] text-xs sm:text-sm font-bold uppercase tracking-widest">
                  Pagar Nusa
                </p>
                <h3 className="text-2xl sm:text-3xl font-black mt-2">
                  Pencak Silat Nahdlatul Ulama
                </h3>
                <p className="text-emerald-100/70 mt-2 text-sm">
                  Rayon Annuqayah
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#06261f]/75 backdrop-blur-xl border border-[#d7b46a]/20 rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-2xl shadow-black/20">
            <p className="text-[#d7b46a] text-xs sm:text-sm font-bold uppercase tracking-widest">
              Profil Rayon
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mt-4 leading-tight">
              Wadah pencak silat, akhlak, dan persaudaraan.
            </h2>

            <p className="text-emerald-100/60 leading-relaxed mt-6 text-sm sm:text-base">
              Pagar Nusa Rayon Annuqayah merupakan wadah pencak silat yang
              berperan dalam pembinaan fisik, mental, kedisiplinan, akhlak,
              serta mempererat ukhuwah antar anggota.
            </p>

            <p className="text-emerald-100/60 leading-relaxed mt-4 text-sm sm:text-base">
              Selain sebagai sarana latihan bela diri, Pagar Nusa juga menjadi
              media pendidikan karakter, pengabdian, dan penguatan nilai-nilai
              Ahlussunnah wal Jama&apos;ah di lingkungan pesantren.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <div className="bg-white/[0.04] border border-[#d7b46a]/15 rounded-3xl p-5">
                <h3 className="text-3xl font-black text-[#d7b46a]">500+</h3>
                <p className="text-emerald-100/50 text-sm mt-2">
                  Anggota Aktif
                </p>
              </div>

              <div className="bg-white/[0.04] border border-[#d7b46a]/15 rounded-3xl p-5">
                <h3 className="text-3xl font-black text-[#d7b46a]">2018</h3>
                <p className="text-emerald-100/50 text-sm mt-2">
                  Tahun Berdiri
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Informasi */}
      <section
        id="informasi"
        className="relative z-10 py-16 md:py-24 px-4 sm:px-6"
      >
        <div className="max-w-7xl mx-auto">
          <SectionTitle
            label="Informasi Rayon"
            title="Pengumuman Terbaru"
            desc="Informasi resmi kegiatan, agenda, dan aktivitas terbaru Pagar Nusa Rayon Annuqayah."
          />

          {pengumuman.length === 0 ? (
            <div className="bg-[#06261f]/70 border border-[#d7b46a]/20 rounded-[2rem] md:rounded-[2.5rem] py-14 md:py-16 text-center px-4">
              <h3 className="text-xl font-bold">Belum Ada Informasi</h3>
              <p className="text-emerald-100/50 mt-2 text-sm">
                Pengumuman terbaru akan tampil di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {pengumuman.map((item) => (
                <div
                  key={item.id}
                  className="group bg-[#06261f]/70 border border-[#d7b46a]/15 rounded-[2rem] overflow-hidden hover:border-[#d7b46a]/45 transition-all duration-300 shadow-xl shadow-black/15"
                >
                  {item.gambar ? (
                    <div className="overflow-hidden h-48 sm:h-52">
                      <img
                        src={item.gambar}
                        alt={item.judul}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  ) : (
                    <div className="h-48 sm:h-52 bg-gradient-to-br from-[#d7b46a]/20 to-[#06261f] flex items-center justify-center">
                      <span className="text-5xl font-black text-[#d7b46a]/35">
                        PN
                      </span>
                    </div>
                  )}

                  <div className="p-5 sm:p-6">
                    <p className="text-[#d7b46a] text-[11px] font-bold uppercase tracking-widest">
                      Pengumuman
                    </p>

                    <h3 className="text-lg sm:text-xl font-black leading-tight line-clamp-2 mt-3">
                      {item.judul}
                    </h3>

                    <p className="text-emerald-100/50 text-sm leading-relaxed mt-3 line-clamp-3">
                      {item.isi}
                    </p>

                    <div className="mt-6 flex items-center justify-between gap-4">
                      <span className="text-xs text-emerald-100/45">
                        {formatTanggal(item.tanggal || item.created_at)}
                      </span>

                      <Link
                        href={`/pengumuman/${item.id}`}
                        className="text-[#d7b46a] hover:text-[#f0cf82] text-sm font-bold transition shrink-0"
                      >
                        Detail →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Jadwal */}
      <section id="jadwal" className="relative z-10 py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <SectionTitle
            label="Jadwal Latihan"
            title="Agenda Latihan Rayon"
            desc="Jadwal latihan rutin anggota dan pelatih Pagar Nusa Rayon Annuqayah."
          />

          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] md:rounded-[2.5rem] p-5 sm:p-6 md:p-8 backdrop-blur-xl shadow-2xl shadow-black/20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-8">
              <div>
                <h3 className="text-xl sm:text-2xl font-black">
                  Jadwal Kegiatan
                </h3>
                <p className="text-emerald-100/50 mt-2 text-sm max-w-xl">
                  Pembinaan teknik, fisik, mental, dan kebersamaan anggota.
                </p>
              </div>

              <Link
                href="/jadwal"
                className="w-full sm:w-auto text-center bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] text-sm font-black px-5 py-3 rounded-2xl transition-all"
              >
                Lihat Detail
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                [
                  "Teknik",
                  "Jurus & Bela Diri",
                  "Latihan jurus dasar dan sparing anggota.",
                  "Kamis",
                  "19:30",
                ],
                [
                  "Fisik",
                  "Stamina",
                  "Pembinaan ketahanan fisik dan disiplin latihan.",
                  "Jum'at",
                  "20:00",
                ],
                [
                  "Mental",
                  "Akhlak",
                  "Penguatan akhlak, mental, dan kebersamaan anggota.",
                  "Jumat",
                  "Ba'da Isya",
                ],
              ].map(([label, title, desc, day, time]) => (
                <div
                  key={title}
                  className="h-full bg-white/[0.04] border border-[#d7b46a]/15 rounded-3xl p-5 sm:p-6 hover:border-[#d7b46a]/40 transition"
                >
                  <p className="text-[#d7b46a] text-xs font-bold uppercase">
                    {label}
                  </p>

                  <h3 className="text-lg sm:text-xl font-black mt-2">
                    {title}
                  </h3>

                  <p className="text-emerald-100/50 text-sm mt-3 leading-relaxed">
                    {desc}
                  </p>

                  <div className="mt-6 flex justify-between items-center gap-3">
                    <span className="text-sm font-bold">{day}</span>
                    <span className="text-[11px] bg-[#d7b46a]/10 text-[#d7b46a] px-3 py-1 rounded-full">
                      {time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Galeri */}
      <section id="galeri" className="relative z-10 py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <SectionTitle
            label="Galeri"
            title="Dokumentasi Kegiatan"
            desc="Dokumentasi latihan, agenda rayon, dan momen kebersamaan keluarga besar Pagar Nusa Rayon Annuqayah."
          />

          {galeri.length === 0 ? (
            <div className="text-center py-16 md:py-20 bg-[#06261f]/70 border border-[#d7b46a]/20 rounded-[2rem] md:rounded-[2.5rem] px-4">
              <p className="text-emerald-100/50">
                Belum ada dokumentasi galeri.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {galeri.map((item) => (
                <div
                  key={item.id}
                  className="group bg-[#06261f]/70 border border-[#d7b46a]/15 rounded-3xl overflow-hidden hover:border-[#d7b46a]/45 transition shadow-xl shadow-black/15"
                >
                  {item.gambar ? (
                    <img
                      src={item.gambar}
                      alt={item.judul}
                      className="w-full aspect-[4/3] sm:aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] sm:aspect-square bg-gradient-to-br from-[#d7b46a]/20 to-white/5 flex items-center justify-center text-[#d7b46a] font-black">
                      PN
                    </div>
                  )}

                  <div className="p-5">
                    <p className="text-xs text-[#d7b46a] mb-2">
                      {formatTanggal(item.tanggal || item.created_at)}
                    </p>

                    <h3 className="font-black text-lg line-clamp-2">
                      {item.judul}
                    </h3>

                    {item.deskripsi && (
                      <p className="text-emerald-100/50 text-sm mt-2 line-clamp-2">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/25 rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-10 md:p-14 shadow-2xl shadow-black/25">
          <p className="text-[#d7b46a] text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] mb-4">
            Portal Rayon
          </p>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight">
            Sistem Informasi Pagar Nusa Rayon Annuqayah
          </h2>

          <p className="text-emerald-100/60 mt-5 max-w-2xl mx-auto leading-relaxed text-sm sm:text-base">
            Silakan masuk menggunakan akun yang telah diberikan oleh pengurus
            untuk mengakses informasi sesuai peran masing-masing.
          </p>

          <Link
            href="/login"
            className="inline-flex w-full sm:w-auto justify-center mt-8 md:mt-9 bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-8 py-4 rounded-2xl transition"
          >
            Login Sekarang
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#d7b46a]/10 bg-[#04130f]/95 pt-14 md:pt-16 pb-10 md:pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <h3 className="text-2xl font-black tracking-wider text-[#d7b46a]">
              PAGAR NUSA
            </h3>

            <p className="text-emerald-100/50 text-sm leading-relaxed mt-4">
              Portal manajemen resmi Pagar Nusa Rayon Annuqayah. Pusat
              integrasi informasi, dokumentasi, dan pengelolaan kegiatan
              organisasi.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#d7b46a] mb-4">
              Navigasi
            </h4>

            <div className="flex flex-col space-y-3 text-sm font-medium text-emerald-100/55">
              {[
                { href: "#profil", label: "Profil Rayon" },
                { href: "#informasi", label: "Pusat Informasi" },
                { href: "#jadwal", label: "Jadwal Latihan" },
                { href: "#galeri", label: "Galeri Media" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hover:text-[#d7b46a] transition"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#d7b46a] mb-4">
              Sekretariat
            </h4>

            <p className="text-emerald-100/55 text-sm leading-relaxed">
              Pagar Nusa Rayon Annuqayah
              <br />
              <span className="text-emerald-100/35">
                Guluk-Guluk, Sumenep, Jawa Timur
              </span>
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#d7b46a] mb-4">
              Media Sosial
            </h4>

            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/6281249354805"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl bg-[#06261f] border border-[#d7b46a]/15 flex items-center justify-center text-green-400 hover:bg-green-500 hover:text-white hover:scale-105 transition-all duration-300"
              >
                <FaWhatsapp size={22} />
              </a>

              <a
                href="https://www.instagram.com/pagarnusarayonpp.annuqayah/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl bg-[#06261f] border border-[#d7b46a]/15 flex items-center justify-center text-pink-400 hover:bg-pink-500 hover:text-white hover:scale-105 transition-all duration-300"
              >
                <FaInstagram size={22} />
              </a>

              <a
                href="https://www.tiktok.com/@pagarnusarayonannuqayah?_r=1&_t=ZS-96ljXh8slwS"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-2xl bg-[#06261f] border border-[#d7b46a]/15 flex items-center justify-center text-white hover:bg-black hover:text-[#d7b46a] hover:scale-105 transition-all duration-300"
              >
                <FaTiktok size={20} />
              </a>
            </div>

            <p className="text-emerald-100/40 text-xs mt-4 leading-relaxed">
              Ikuti kegiatan latihan, dokumentasi, prestasi, dan informasi
              terbaru Pagar Nusa Rayon Annuqayah melalui media sosial resmi.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-[#d7b46a]/10">
          <p className="text-center text-xs text-emerald-100/40 tracking-wide leading-relaxed">
            © {new Date().getFullYear()} Pagar Nusa Rayon Annuqayah. Hak Cipta
            Dilindungi.
          </p>
        </div>
      </footer>
    </main>
  );
}
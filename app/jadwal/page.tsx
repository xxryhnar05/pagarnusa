"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Jadwal = {
  id: string;
  tanggal: string | null;
  hari: string;
  jam: string;
  lokasi: string;
  pelatih?: {
    nama: string;
  }[] | null;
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

export default function DetailJadwalPage() {
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJadwal();
  }, []);

  async function getJadwal() {
    setLoading(true);

    const { data, error } = await supabase
      .from("jadwal_latihan")
      .select("id, tanggal, hari, jam, lokasi, pelatih(nama)")
      .order("tanggal", { ascending: true });

    if (error) {
      console.error("Error jadwal:", error.message);
      setLoading(false);
      return;
    }

    setJadwal(data || []);
    setLoading(false);
  }

  function formatTanggal(tanggal?: string | null) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      <div className="relative z-10 max-w-7xl mx-auto px-5 py-10 md:py-14">
        <Link
          href="/#jadwal"
          className="inline-flex items-center gap-2 mb-10 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
        >
          <span className="text-lg">←</span>
          Kembali ke Beranda
        </Link>

        <div className="mb-12 max-w-3xl">
          <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-5">
            <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
            <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
              Jadwal Latihan
            </p>
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            Jadwal Detail
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
              Pagar Nusa
            </span>
          </h1>

          <p className="text-emerald-100/60 mt-5 max-w-2xl leading-relaxed">
            Daftar jadwal latihan Pagar Nusa Rayon Annuqayah yang telah dibuat
            oleh pengurus sebagai acuan kegiatan dan presensi anggota.
          </p>
        </div>

        {loading ? (
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] p-10 text-center text-emerald-100/55 shadow-2xl shadow-black/20">
            Memuat jadwal latihan...
          </div>
        ) : jadwal.length === 0 ? (
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] p-10 text-center text-emerald-100/55 shadow-2xl shadow-black/20">
            Belum ada jadwal latihan.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jadwal.map((item) => (
              <div
                key={item.id}
                className="group bg-[#06261f]/75 backdrop-blur-xl border border-[#d7b46a]/15 rounded-[2rem] p-6 hover:border-[#d7b46a]/45 transition-all duration-300 shadow-xl shadow-black/15"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[#d7b46a] text-sm font-bold uppercase tracking-widest">
                      {item.hari}
                    </p>

                    <h2 className="text-2xl font-black mt-2 leading-tight">
                      {formatTanggal(item.tanggal)}
                    </h2>
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center">
                    <span className="text-[#d7b46a] font-black text-sm">
                      PN
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <p className="text-emerald-100/45 text-xs font-bold uppercase tracking-widest">
                    Jam Latihan
                  </p>
                  <p className="text-4xl font-black mt-2 text-[#d7b46a]">
                    {item.jam}
                  </p>
                </div>

                <div className="mt-6 space-y-3 text-sm">
                  <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                    <p className="text-emerald-100/40 text-xs mb-1">
                      Lokasi
                    </p>
                    <p className="text-emerald-50 font-semibold">
                      {item.lokasi || "-"}
                    </p>
                  </div>

                  <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                    <p className="text-emerald-100/40 text-xs mb-1">
                      Pelatih
                    </p>
                    <p className="text-emerald-50 font-semibold">
                      {item.pelatih?.[0]?.nama || "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 bg-[#d7b46a]/10 border border-[#d7b46a]/20 rounded-2xl p-4">
                  <p className="text-[#f0d98f] text-sm leading-relaxed">
                    Latihan ini digunakan sebagai agenda kegiatan dan dasar
                    presensi anggota.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
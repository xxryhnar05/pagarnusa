"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Pengumuman = {
  id: string;
  judul: string;
  isi: string;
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

export default function DetailPengumuman() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<Pengumuman | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDetail();
  }, []);

  async function getDetail() {
    setLoading(true);

    const { data, error } = await supabase
      .from("pengumuman")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error(error.message);
      setLoading(false);
      return;
    }

    setData(data);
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

      <div className="relative z-10 max-w-5xl mx-auto px-5 py-10 md:py-14">
        <button
          onClick={() => router.push("/#informasi")}
          className="inline-flex items-center gap-2 mb-10 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
        >
          <span className="text-lg">←</span>
          Kembali ke Informasi
        </button>

        {loading ? (
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] p-10 text-center text-emerald-100/55 shadow-2xl shadow-black/20">
            Memuat detail pengumuman...
          </div>
        ) : !data ? (
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2rem] p-10 text-center shadow-2xl shadow-black/20">
            <h1 className="text-2xl font-black">
              Pengumuman tidak ditemukan
            </h1>
            <p className="text-emerald-100/50 mt-2">
              Data pengumuman mungkin sudah dihapus.
            </p>
          </div>
        ) : (
          <article className="bg-[#06261f]/75 backdrop-blur-xl border border-[#d7b46a]/20 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/25">
            {data.gambar ? (
              <div className="relative overflow-hidden">
                <img
                  src={data.gambar}
                  alt={data.judul}
                  className="w-full h-[260px] md:h-[430px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04130f]/70 via-transparent to-transparent" />
              </div>
            ) : (
              <div className="w-full h-[260px] md:h-[430px] bg-gradient-to-br from-[#d7b46a]/20 via-[#06261f] to-[#04130f] flex items-center justify-center">
                <span className="text-[#d7b46a]/40 text-6xl font-black">
                  PN
                </span>
              </div>
            )}

            <div className="p-6 md:p-10">
              <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                  Pengumuman Rayon
                </p>
              </div>

              <h1 className="text-3xl md:text-5xl font-black mt-2 leading-tight tracking-tight">
                {data.judul}
              </h1>

              <div className="mt-5 inline-flex items-center gap-2 bg-white/[0.04] border border-white/[0.06] rounded-full px-4 py-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d7b46a]" />
                <p className="text-emerald-100/55 text-sm">
                  {formatTanggal(data.tanggal || data.created_at)}
                </p>
              </div>

              <div className="mt-8 border-t border-[#d7b46a]/15 pt-8">
                <p className="text-emerald-100/75 leading-relaxed whitespace-pre-line text-base md:text-lg">
                  {data.isi}
                </p>
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Anggota = {
  id: string;
  nia: string;
  nama: string;
  tingkatan: string;
  no_hp: string;
  status: string;
};

type Jadwal = {
  id: string;
  tanggal: string;
  hari: string;
  jam: string;
  lokasi: string;
};

type Absensi = {
  id: string;
  anggota_id: string;
  jadwal_id: string;
  status: string;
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

export default function PresensiPage() {
  const router = useRouter();
  const params = useParams();

  const jadwalId = params.id as string;

  const [jadwal, setJadwal] = useState<Jadwal | null>(null);
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [absensi, setAbsensi] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterTingkatan, setFilterTingkatan] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);

    const { data: jadwalData, error: jadwalError } = await supabase
      .from("jadwal_latihan")
      .select("*")
      .eq("id", jadwalId)
      .single();

    if (jadwalError) {
      alert(jadwalError.message);
      router.push("/dashboard/pengurus/jadwal");
      return;
    }

    setJadwal(jadwalData);

    const { data: anggotaData, error: anggotaError } = await supabase
      .from("anggota")
      .select("id, nia, nama, tingkatan, no_hp, status")
      .order("nama", { ascending: true });

    if (anggotaError) {
      alert(anggotaError.message);
      setLoading(false);
      return;
    }

    setAnggota(anggotaData || []);

    const { data: absensiData, error: absensiError } = await supabase
      .from("absensi_anggota")
      .select("*")
      .eq("jadwal_id", jadwalId);

    if (absensiError) {
      alert(absensiError.message);
      setLoading(false);
      return;
    }

    const map: Record<string, string> = {};

    (absensiData || []).forEach((item: Absensi) => {
      map[item.anggota_id] = item.status;
    });

    setAbsensi(map);
    setLoading(false);
  }

  async function updateAbsensi(anggotaId: string, status: string) {
    setSavingId(anggotaId);

    const { error } = await supabase.from("absensi_anggota").upsert(
      {
        anggota_id: anggotaId,
        jadwal_id: jadwalId,
        tanggal: jadwal?.tanggal,
        status,
      },
      {
        onConflict: "anggota_id,jadwal_id",
      }
    );

    if (error) {
      alert(error.message);
    } else {
      setAbsensi((prev) => ({
        ...prev,
        [anggotaId]: status,
      }));
    }

    setSavingId(null);
  }

  function formatTanggal(tanggal?: string) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const filtered = anggota.filter((item) => {
    const keyword = search.toLowerCase();

    const cocokSearch =
      item.nama?.toLowerCase().includes(keyword) ||
      item.nia?.toLowerCase().includes(keyword);

    const cocokTingkatan = filterTingkatan
      ? item.tingkatan === filterTingkatan
      : true;

    return cocokSearch && cocokTingkatan;
  });

  const listTingkatan = Array.from(
    new Set(anggota.map((item) => item.tingkatan).filter(Boolean))
  );

  const totalHadir = Object.values(absensi).filter((s) => s === "hadir").length;
  const totalIzin = Object.values(absensi).filter((s) => s === "izin").length;
  const totalSakit = Object.values(absensi).filter((s) => s === "sakit").length;
  const totalAlpha = Object.values(absensi).filter((s) => s === "alpha").length;

  const statusList = [
    { key: "hadir", label: "Hadir" },
    { key: "izin", label: "Izin" },
    { key: "sakit", label: "Sakit" },
    { key: "alpha", label: "Alpha" },
  ];

  const inputClass =
    "w-full bg-[#04130f] border border-[#d7b46a]/15 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 placeholder:text-emerald-100/25 transition";

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      <div className="relative z-10 max-w-7xl mx-auto px-5 py-10">
        <button
          onClick={() => router.push("/dashboard/pengurus/jadwal")}
          className="inline-flex items-center gap-2 mb-8 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
        >
          <span className="text-lg">←</span>
          Kembali ke Jadwal
        </button>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mb-8">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2.5rem] p-7 md:p-10 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Presensi Latihan
              </p>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Presensi
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                Semua Anggota
              </span>
            </h1>

            <p className="text-emerald-100/60 mt-5 max-w-2xl leading-relaxed">
              Tandai kehadiran seluruh anggota berdasarkan jadwal latihan yang
              telah dibuat oleh pengurus.
            </p>
          </div>

          {jadwal && (
            <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[2.5rem] p-7 shadow-2xl shadow-black/20 flex flex-col justify-between">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                  Detail Jadwal
                </p>

                <h2 className="text-2xl font-black mt-4">{jadwal.hari}</h2>

                <p className="text-3xl font-black text-[#d7b46a] mt-2">
                  {jadwal.jam}
                </p>

                <p className="text-emerald-100/60 mt-3">
                  {formatTanggal(jadwal.tanggal)}
                </p>
              </div>

              <div className="mt-6 bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                <p className="text-emerald-100/40 text-xs mb-1">Lokasi</p>
                <p className="text-emerald-50 font-semibold">
                  {jadwal.lokasi}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            ["Total Anggota", anggota.length, "Semua anggota"],
            ["Hadir", totalHadir, "Datang latihan"],
            ["Izin", totalIzin, "Izin kegiatan"],
            ["Sakit", totalSakit, "Keterangan sakit"],
            ["Alpha", totalAlpha, "Tanpa keterangan"],
          ].map(([title, value, desc]) => (
            <div
              key={title}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 shadow-xl shadow-black/15 backdrop-blur-xl hover:border-[#d7b46a]/40 transition"
            >
              <p className="text-3xl font-black text-[#d7b46a]">{value}</p>
              <h2 className="text-sm font-black mt-2">{title}</h2>
              <p className="text-xs text-emerald-100/45 mt-1">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 mb-6 backdrop-blur-xl shadow-xl shadow-black/15">
          <div className="mb-4">
            <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
              Filter Presensi
            </p>
            <h2 className="text-xl font-black mt-2">Cari Semua Anggota</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Cari nama atau NIA anggota..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass}
            />

            <select
              value={filterTingkatan}
              onChange={(e) => setFilterTingkatan(e.target.value)}
              className={inputClass}
            >
              <option value="">Semua Tingkatan</option>

              {listTingkatan.map((tingkatan) => (
                <option key={tingkatan} value={tingkatan}>
                  {tingkatan}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] overflow-hidden shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="px-5 py-5 border-b border-[#d7b46a]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">Daftar Presensi</h2>
              <p className="text-emerald-100/45 text-sm mt-1">
                Menampilkan {filtered.length} dari {anggota.length} anggota.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.04] text-[#d7b46a] uppercase text-xs">
                <tr>
                  <th className="p-5 text-left">Anggota</th>
                  <th className="p-5 text-left hidden md:table-cell">
                    Tingkatan
                  </th>
                  <th className="p-5 text-left hidden md:table-cell">No HP</th>
                  <th className="p-5 text-left hidden md:table-cell">
                    Status Anggota
                  </th>
                  <th className="p-5 text-left">Status Presensi</th>
                  <th className="p-5 text-right">Presensi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-10 text-center text-emerald-100/45"
                    >
                      Memuat data...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-10 text-center text-emerald-100/45"
                    >
                      Data anggota tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const currentStatus = absensi[item.id] || "";

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-[#d7b46a]/10 hover:bg-white/[0.03] transition"
                      >
                        <td className="p-5">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-[#d7b46a] flex items-center justify-center text-[#06261f] font-black">
                              {item.nama?.charAt(0).toUpperCase() || "A"}
                            </div>

                            <div>
                              <p className="font-black">{item.nama}</p>
                              <p className="text-xs text-emerald-100/45">
                                NIA: {item.nia || "-"}
                              </p>
                              <p className="text-[11px] text-emerald-100/35 mt-0.5">
                                {currentStatus
                                  ? `Presensi: ${currentStatus}`
                                  : "Belum diisi"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="p-5 hidden md:table-cell text-emerald-100/55">
                          {item.tingkatan || "-"}
                        </td>

                        <td className="p-5 hidden md:table-cell text-emerald-100/55">
                          {item.no_hp || "-"}
                        </td>

                        <td className="p-5 hidden md:table-cell">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              item.status === "aktif"
                                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                                : "bg-red-500/10 text-red-300 border-red-500/20"
                            }`}
                          >
                            {item.status || "-"}
                          </span>
                        </td>

                        <td className="p-5">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              currentStatus === "hadir"
                                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                                : currentStatus === "izin"
                                ? "bg-[#d7b46a]/10 text-[#d7b46a] border-[#d7b46a]/20"
                                : currentStatus === "sakit"
                                ? "bg-blue-500/10 text-blue-300 border-blue-500/20"
                                : currentStatus === "alpha"
                                ? "bg-red-500/10 text-red-300 border-red-500/20"
                                : "bg-white/5 text-emerald-100/45 border-white/10"
                            }`}
                          >
                            {currentStatus || "Belum"}
                          </span>
                        </td>

                        <td className="p-5">
                          <div className="flex justify-end flex-wrap gap-2">
                            {statusList.map((status) => (
                              <button
                                key={status.key}
                                disabled={savingId === item.id}
                                onClick={() =>
                                  updateAbsensi(item.id, status.key)
                                }
                                className={`px-3 py-2 rounded-xl text-xs font-black border transition disabled:opacity-50 ${
                                  currentStatus === status.key
                                    ? "bg-[#d7b46a] text-[#06261f] border-[#d7b46a]"
                                    : "bg-white/5 text-emerald-100/65 border-white/10 hover:bg-[#d7b46a]/10 hover:text-[#d7b46a] hover:border-[#d7b46a]/30"
                                }`}
                              >
                                {savingId === item.id ? "..." : status.label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style jsx>{`
        option {
          background: #04130f;
          color: white;
        }
      `}</style>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Jadwal = {
  id: string;
  tanggal: string;
  hari: string;
  jam: string;
  lokasi: string;
  pelatih_id: string | null;
  pelatih?: {
    nama: string;
  } | null;
};

type Pelatih = {
  id: string;
  nama: string;
};

const emptyForm = {
  tanggal: "",
  hari: "",
  jam: "",
  lokasi: "",
  pelatih_id: "",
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

export default function KelolaJadwal() {
  const router = useRouter();

  const [data, setData] = useState<Jadwal[]>([]);
  const [pelatih, setPelatih] = useState<Pelatih[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [filterHari, setFilterHari] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const listHari = [
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
  ];

  useEffect(() => {
    fetchData();
    fetchPelatih();
  }, []);

  async function fetchData() {
    const { data, error } = await supabase
      .from("jadwal_latihan")
      .select("*, pelatih(nama)")
      .order("tanggal", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setData(data || []);
  }

  async function fetchPelatih() {
    const { data, error } = await supabase
      .from("pelatih")
      .select("id, nama")
      .order("nama", { ascending: true });

    if (error) {
      alert(error.message);
      return;
    }

    setPelatih(data || []);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const payload = {
      tanggal: form.tanggal,
      hari: form.hari,
      jam: form.jam,
      lokasi: form.lokasi,
      pelatih_id: form.pelatih_id || null,
    };

    const query = editId
      ? supabase.from("jadwal_latihan").update(payload).eq("id", editId)
      : supabase.from("jadwal_latihan").insert([payload]);

    const { error } = await query;

    if (error) {
      alert(error.message);
    } else {
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      fetchData();
    }

    setLoading(false);
  }

  function handleEdit(item: Jadwal) {
    setEditId(item.id);

    setForm({
      tanggal: item.tanggal || "",
      hari: item.hari || "",
      jam: item.jam || "",
      lokasi: item.lokasi || "",
      pelatih_id: item.pelatih_id || "",
    });

    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus jadwal ini?")) return;

    const { error } = await supabase
      .from("jadwal_latihan")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      fetchData();
    }
  }

  function formatTanggal(tanggal: string) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const filtered = data.filter((item) => {
    if (!filterHari) return true;
    return item.hari === filterHari;
  });

  const inputClass =
    "w-full bg-[#04130f] border border-[#d7b46a]/15 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 placeholder:text-emerald-100/25 transition";

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#06261f] border border-[#d7b46a]/20 rounded-[2rem] overflow-hidden shadow-2xl">
            <div className="border-b border-[#d7b46a]/10 px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Form Jadwal
                </p>
                <h2 className="text-xl md:text-2xl font-black">
                  {editId ? "Edit Jadwal Latihan" : "Tambah Jadwal Latihan"}
                </h2>
                <p className="text-emerald-100/50 text-sm mt-1">
                  Jadwal ini akan digunakan untuk presensi semua anggota.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-2xl transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Tanggal Latihan *
                </label>
                <input
                  required
                  type="date"
                  className={inputClass}
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Hari *
                </label>
                <select
                  required
                  className={inputClass}
                  value={form.hari}
                  onChange={(e) => setForm({ ...form, hari: e.target.value })}
                >
                  <option value="">Pilih hari</option>

                  {listHari.map((hari) => (
                    <option key={hari} value={hari}>
                      {hari}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Jam Latihan *
                </label>
                <input
                  required
                  type="time"
                  className={inputClass}
                  value={form.jam}
                  onChange={(e) => setForm({ ...form, jam: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Pelatih
                </label>
                <select
                  className={inputClass}
                  value={form.pelatih_id}
                  onChange={(e) =>
                    setForm({ ...form, pelatih_id: e.target.value })
                  }
                >
                  <option value="">Tanpa pelatih</option>

                  {pelatih.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Lokasi Latihan *
                </label>
                <input
                  required
                  className={inputClass}
                  placeholder="Contoh: Lapangan Pesantren"
                  value={form.lokasi}
                  onChange={(e) =>
                    setForm({ ...form, lokasi: e.target.value })
                  }
                />
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  disabled={loading}
                  className="bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-3 rounded-2xl transition disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : editId ? "Update" : "Simpan"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-white/5 hover:bg-white/10 border border-[#d7b46a]/15 px-6 py-3 rounded-2xl transition"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-5 py-10">
        <button
          onClick={() => router.push("/dashboard/pengurus")}
          className="inline-flex items-center gap-2 mb-8 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
        >
          <span className="text-lg">←</span>
          Kembali ke Dashboard
        </button>

        {/* Header */}
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mb-8">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2.5rem] p-7 md:p-10 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Jadwal Latihan
              </p>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Kelola
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                Agenda Latihan
              </span>
            </h1>

            <p className="text-emerald-100/60 mt-5 max-w-2xl leading-relaxed">
              Buat dan atur jadwal latihan sebagai dasar presensi anggota Pagar
              Nusa Rayon Annuqayah.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[2.5rem] p-7 shadow-2xl shadow-black/20 flex flex-col justify-between">
            <div>
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Aksi Cepat
              </p>
              <h2 className="text-2xl font-black mt-4">
                Tambah Jadwal Baru
              </h2>
              <p className="text-emerald-100/55 text-sm mt-3 leading-relaxed">
                Tentukan hari, tanggal, jam, lokasi, dan pelatih yang bertugas.
              </p>
            </div>

            <button
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
                setShowForm(true);
              }}
              className="mt-8 bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-4 rounded-2xl shadow-lg shadow-[#d7b46a]/10 transition"
            >
              + Tambah Jadwal
            </button>
          </div>
        </div>

        {/* Stats + Filter */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
            <div className="w-11 h-11 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center mb-5">
              <span className="text-[#d7b46a] font-black">PN</span>
            </div>
            <p className="text-3xl md:text-4xl font-black text-[#d7b46a]">
              {data.length}
            </p>
            <h2 className="text-sm font-black mt-2">Total Jadwal</h2>
            <p className="text-xs text-emerald-100/45 mt-1">
              Semua agenda latihan.
            </p>
          </div>

          <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
            <div className="w-11 h-11 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center mb-5">
              <span className="text-[#d7b46a] font-black">✓</span>
            </div>
            <p className="text-2xl md:text-3xl font-black text-[#d7b46a]">
              {filterHari || "Semua"}
            </p>
            <h2 className="text-sm font-black mt-2">Filter Hari</h2>
            <p className="text-xs text-emerald-100/45 mt-1">
              Jadwal berdasarkan hari.
            </p>
          </div>

          <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
            <div className="w-11 h-11 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center mb-5">
              <span className="text-[#d7b46a] font-black">ID</span>
            </div>
            <p className="text-2xl md:text-3xl font-black text-[#d7b46a]">
              Siap Digunakan
            </p>
            <h2 className="text-sm font-black mt-2">Presensi</h2>
            <p className="text-xs text-emerald-100/45 mt-1">
              Terhubung ke presensi.
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 mb-6 backdrop-blur-xl shadow-xl shadow-black/15">
          <div className="mb-4">
            <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
              Filter Jadwal
            </p>
            <h2 className="text-xl font-black mt-2">
              Pilih Berdasarkan Hari
            </h2>
          </div>

          <select
            value={filterHari}
            onChange={(e) => setFilterHari(e.target.value)}
            className={inputClass}
          >
            <option value="">Semua Hari</option>

            {listHari.map((hari) => (
              <option key={hari} value={hari}>
                {hari}
              </option>
            ))}
          </select>
        </div>

        {/* List */}
        <div className="mb-5">
          <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
            Daftar Agenda
          </p>
          <h2 className="text-2xl md:text-3xl font-black mt-2">
            Jadwal Latihan Tersimpan
          </h2>
          <p className="text-emerald-100/45 text-sm mt-2">
            Menampilkan {filtered.length} dari {data.length} jadwal.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 hover:border-[#d7b46a]/45 transition shadow-xl shadow-black/15 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[#d7b46a] text-sm font-bold uppercase tracking-widest">
                    {item.hari}
                  </p>

                  <h2 className="text-2xl font-black mt-2">
                    {formatTanggal(item.tanggal)}
                  </h2>

                  <p className="text-4xl font-black mt-3 text-[#d7b46a]">
                    {item.jam}
                  </p>
                </div>

                <span className="bg-[#d7b46a]/10 text-[#d7b46a] border border-[#d7b46a]/20 px-3 py-1 rounded-full text-xs font-bold">
                  Jadwal Presensi
                </span>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                  <p className="text-emerald-100/40 text-xs mb-1">Lokasi</p>
                  <p className="text-emerald-50 font-semibold">
                    {item.lokasi || "-"}
                  </p>
                </div>

                <div className="bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4">
                  <p className="text-emerald-100/40 text-xs mb-1">Pelatih</p>
                  <p className="text-emerald-50 font-semibold">
                    {item.pelatih?.nama || "-"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                <button
                  onClick={() => handleEdit(item)}
                  className="bg-[#d7b46a]/10 text-[#d7b46a] hover:bg-[#d7b46a] hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="bg-red-500/10 text-red-300 hover:bg-red-500 hover:text-white px-4 py-2 rounded-xl transition font-black"
                >
                  Hapus
                </button>

                <button
                  onClick={() =>
                    router.push(`/dashboard/pengurus/presensi/${item.id}`)
                  }
                  className="bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black"
                >
                  Buka Presensi
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="md:col-span-2 text-center text-emerald-100/45 p-10 bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem]">
              Data jadwal kosong.
            </div>
          )}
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
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Galeri = {
  id: string;
  judul: string;
  deskripsi: string;
  gambar: string;
  tanggal: string;
};

const emptyForm = {
  judul: "",
  deskripsi: "",
  gambar: "",
  tanggal: "",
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

export default function KelolaGaleri() {
  const router = useRouter();

  const [data, setData] = useState<Galeri[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGaleri();
  }, []);

  async function fetchGaleri() {
    const { data, error } = await supabase
      .from("galeri")
      .select("*")
      .order("tanggal", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setData(data || []);
  }

  async function uploadGambar() {
    if (!file) return form.gambar;

    const ext = file.name.split(".").pop();
    const fileName = `galeri-${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from("galeri").upload(fileName, file);

    if (error) {
      alert("Upload gambar gagal: " + error.message);
      return form.gambar;
    }

    const { data } = supabase.storage.from("galeri").getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const gambarUrl = await uploadGambar();

    const payload = {
      judul: form.judul,
      deskripsi: form.deskripsi,
      tanggal: form.tanggal || new Date().toISOString().slice(0, 10),
      gambar: gambarUrl,
    };

    const query = editId
      ? supabase.from("galeri").update(payload).eq("id", editId)
      : supabase.from("galeri").insert([payload]);

    const { error } = await query;

    if (error) {
      alert(error.message);
    } else {
      setForm(emptyForm);
      setFile(null);
      setPreview("");
      setEditId(null);
      setShowForm(false);
      fetchGaleri();
    }

    setLoading(false);
  }

  function handleEdit(item: Galeri) {
    setEditId(item.id);
    setForm({
      judul: item.judul || "",
      deskripsi: item.deskripsi || "",
      gambar: item.gambar || "",
      tanggal: item.tanggal || "",
    });
    setPreview(item.gambar || "");
    setFile(null);
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus foto galeri ini?")) return;

    const { error } = await supabase.from("galeri").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchGaleri();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];

    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function openTambah() {
    setEditId(null);
    setForm(emptyForm);
    setFile(null);
    setPreview("");
    setShowForm(true);
  }

  function formatTanggal(tanggal: string) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const filtered = data.filter((item) =>
    item.judul.toLowerCase().includes(search.toLowerCase())
  );

  const inputClass =
    "w-full bg-[#04130f] border border-[#d7b46a]/15 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 placeholder:text-emerald-100/25 transition";

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#06261f] border border-[#d7b46a]/20 rounded-[2rem] shadow-2xl">
            <div className="sticky top-0 bg-[#06261f]/95 backdrop-blur-xl border-b border-[#d7b46a]/10 px-6 py-5 flex items-center justify-between z-10">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Form Galeri
                </p>
                <h2 className="text-xl md:text-2xl font-black">
                  {editId ? "Edit Galeri" : "Tambah Galeri"}
                </h2>
                <p className="text-emerald-100/50 text-sm mt-1">
                  Upload dokumentasi kegiatan Pagar Nusa.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Foto Kegiatan
                </label>

                <div className="bg-white/[0.04] border border-dashed border-[#d7b46a]/20 rounded-3xl p-4">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-2xl border border-[#d7b46a]/20 mb-4"
                    />
                  ) : (
                    <div className="w-full h-64 bg-[#04130f] rounded-2xl border border-[#d7b46a]/20 flex items-center justify-center text-emerald-100/35 mb-4">
                      Belum ada foto
                    </div>
                  )}

                  <label className="inline-flex bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-5 py-3 rounded-2xl cursor-pointer transition">
                    Pilih Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {file && (
                    <p className="text-xs text-[#d7b46a] mt-3">
                      File dipilih: {file.name}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Judul Foto *
                </label>

                <input
                  required
                  className={inputClass}
                  placeholder="Contoh: Latihan Gabungan"
                  value={form.judul}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      judul: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Tanggal Kegiatan
                </label>

                <input
                  type="date"
                  className={inputClass}
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tanggal: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Deskripsi
                </label>

                <textarea
                  className={`${inputClass} min-h-28 resize-none`}
                  placeholder="Tulis keterangan kegiatan..."
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      deskripsi: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  disabled={loading}
                  className="bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-3 rounded-2xl transition disabled:opacity-50"
                >
                  {loading
                    ? "Menyimpan..."
                    : editId
                    ? "Update Galeri"
                    : "Simpan Galeri"}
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
                Dokumentasi Rayon
              </p>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Kelola
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                Galeri Kegiatan
              </span>
            </h1>

            <p className="text-emerald-100/60 mt-5 max-w-2xl leading-relaxed">
              Upload, edit, dan hapus dokumentasi kegiatan resmi Pagar Nusa
              Rayon Annuqayah.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[2.5rem] p-7 shadow-2xl shadow-black/20 flex flex-col justify-between">
            <div>
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Aksi Cepat
              </p>
              <h2 className="text-2xl font-black mt-4">
                Tambah Foto Kegiatan
              </h2>
              <p className="text-emerald-100/55 text-sm mt-3 leading-relaxed">
                Pilih foto kegiatan, isi judul, tanggal, dan deskripsi agar
                tampil pada halaman galeri.
              </p>
            </div>

            <button
              onClick={openTambah}
              className="mt-8 bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-4 rounded-2xl shadow-lg shadow-[#d7b46a]/10 transition"
            >
              + Tambah Foto
            </button>
          </div>
        </div>

        {/* Search + Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-6 shadow-xl shadow-black/15 backdrop-blur-xl">
            <p className="text-3xl md:text-4xl font-black text-[#d7b46a]">
              {data.length}
            </p>
            <h2 className="text-sm font-black mt-2">Total Foto</h2>
            <p className="text-xs text-emerald-100/45 mt-1">
              Semua dokumentasi tersimpan.
            </p>
          </div>

          <div className="md:col-span-2 bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 shadow-xl shadow-black/15 backdrop-blur-xl">
            <div className="mb-4">
              <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                Pencarian
              </p>
              <h2 className="text-xl font-black mt-2">Cari Judul Galeri</h2>
            </div>

            <input
              placeholder="Cari judul galeri..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* List */}
        <div className="mb-5">
          <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
            Daftar Dokumentasi
          </p>
          <h2 className="text-2xl md:text-3xl font-black mt-2">
            Galeri Tersimpan
          </h2>
          <p className="text-emerald-100/45 text-sm mt-2">
            Menampilkan {filtered.length} dari {data.length} foto.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] overflow-hidden hover:border-[#d7b46a]/45 transition shadow-xl shadow-black/15 backdrop-blur-xl"
            >
              {item.gambar ? (
                <img
                  src={item.gambar}
                  alt={item.judul}
                  className="w-full h-56 object-cover border-b border-[#d7b46a]/10"
                />
              ) : (
                <div className="w-full h-56 bg-gradient-to-br from-[#d7b46a]/20 to-[#04130f] flex items-center justify-center text-[#d7b46a] font-black">
                  PN
                </div>
              )}

              <div className="p-6">
                <p className="text-xs text-[#d7b46a] mb-3">
                  {formatTanggal(item.tanggal)}
                </p>

                <h2 className="text-xl font-black line-clamp-2">
                  {item.judul}
                </h2>

                <p className="text-emerald-100/50 text-sm mt-3 line-clamp-3 leading-relaxed">
                  {item.deskripsi || "Tidak ada deskripsi."}
                </p>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() => handleEdit(item)}
                    className="bg-[#d7b46a]/10 hover:bg-[#d7b46a] text-[#d7b46a] hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="bg-red-500/10 hover:bg-red-500 text-red-300 hover:text-white px-4 py-2 rounded-xl transition font-black"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="md:col-span-2 lg:col-span-3 bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-10 text-center text-emerald-100/45">
              Data galeri kosong.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
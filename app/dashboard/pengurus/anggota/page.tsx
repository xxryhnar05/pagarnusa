"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

type Anggota = {
  id: string;
  nia: string;
  nik: string;
  nama: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  alamat: string;
  alamat_pondok: string;
  no_hp: string;
  tingkatan: string;
  tanggal_masuk: string;
  status: string;
  user_id: string | null;
  foto: string;
};

const emptyForm = {
  nia: "",
  nik: "",
  nama: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "",
  alamat: "",
  alamat_pondok: "",
  no_hp: "",
  tingkatan: "",
  tanggal_masuk: "",
  status: "aktif",
  foto: "",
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

export default function KelolaAnggota() {
  const router = useRouter();

  const [data, setData] = useState<Anggota[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filterTingkatan, setFilterTingkatan] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewFoto, setPreviewFoto] = useState("");

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [selectedAnggota, setSelectedAnggota] = useState<Anggota | null>(null);
  const [accountNia, setAccountNia] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);

  const inputClass =
    "w-full bg-[#04130f] border border-[#d7b46a]/15 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 placeholder:text-emerald-100/25 transition";

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data, error } = await supabase
      .from("anggota")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setData(data || []);
  }

  async function uploadFoto() {
    if (!fotoFile) return form.foto;

    const ext = fotoFile.name.split(".").pop();
    const fileName = `anggota-${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("anggota")
      .upload(fileName, fotoFile);

    if (error) {
      alert("Upload foto gagal: " + error.message);
      return form.foto;
    }

    const { data } = supabase.storage.from("anggota").getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const fotoUrl = await uploadFoto();

    const payload = {
      ...form,
      nia: form.nia.trim().toUpperCase(),
      foto: fotoUrl,
    };

    const query = editId
      ? supabase.from("anggota").update(payload).eq("id", editId)
      : supabase.from("anggota").insert([payload]);

    const { error } = await query;

    if (error) {
      alert(error.message);
    } else {
      setForm(emptyForm);
      setFotoFile(null);
      setPreviewFoto("");
      setEditId(null);
      setShowForm(false);
      fetchData();
    }

    setLoading(false);
  }

  function handleEdit(item: Anggota) {
    setEditId(item.id);

    setForm({
      nia: item.nia || "",
      nik: item.nik || "",
      nama: item.nama || "",
      tempat_lahir: item.tempat_lahir || "",
      tanggal_lahir: item.tanggal_lahir || "",
      jenis_kelamin: item.jenis_kelamin || "",
      alamat: item.alamat || "",
      no_hp: item.no_hp || "",
      tingkatan: item.tingkatan || "",
      tanggal_masuk: item.tanggal_masuk || "",
      status: item.status || "aktif",
      foto: item.foto || "",
      alamat_pondok: item.alamat_pondok || "",
    });

    setPreviewFoto(item.foto || "");
    setFotoFile(null);
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus anggota ini?")) return;

    const { error } = await supabase.from("anggota").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchData();
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedAnggota) return;

    setAccountLoading(true);

    const res = await fetch("/api/create-anggota-account", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        anggota_id: selectedAnggota.id,
        nia: accountNia.trim().toUpperCase(),
        password: accountPassword,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      alert(result.message);
      setAccountLoading(false);
      return;
    }

    alert("Akun anggota berhasil dibuat.");

    setShowAccountForm(false);
    setSelectedAnggota(null);
    setAccountNia("");
    setAccountPassword("");
    fetchData();

    setAccountLoading(false);
  }

  function openTambahForm() {
    setShowForm(true);
    setEditId(null);
    setForm(emptyForm);
    setFotoFile(null);
    setPreviewFoto("");
  }

  function getInitial(name: string) {
    return name ? name.charAt(0).toUpperCase() : "?";
  }

  function exportPerTingkatan(tingkatan: string) {
    const anggotaFiltered = data.filter((item) => item.tingkatan === tingkatan);

    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Laporan Data Anggota Pagar Nusa", 14, 18);

    doc.setFontSize(11);
    doc.text("Rayon Annuqayah", 14, 26);
    doc.text(`Tingkatan: ${tingkatan}`, 14, 34);
    doc.text(`Jumlah Anggota: ${anggotaFiltered.length}`, 14, 42);
    doc.text(
      `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
      14,
      50,
    );

    autoTable(doc, {
      startY: 58,
      head: [
        [
          "No",
          "NIA",
          "NIK",
          "Nama",
          "Jenis Kelamin",
          "No HP",
          "Tanggal Masuk",
          "Status",
        ],
      ],
      body: anggotaFiltered.map((item, index) => [
        index + 1,
        item.nia || "-",
        item.nik || "-",
        item.nama || "-",
        item.jenis_kelamin || "-",
        item.no_hp || "-",
        item.tanggal_masuk || "-",
        item.status || "-",
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [215, 180, 106],
        textColor: [6, 38, 31],
      },
      styles: {
        fontSize: 9,
      },
    });

    doc.save(`laporan-anggota-${tingkatan}.pdf`);
  }

  function exportFilterAktif() {
    if (!filterTingkatan) {
      alert("Pilih tingkatan dulu sebelum export.");
      return;
    }

    exportPerTingkatan(filterTingkatan);
  }

  async function importExcel(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json<any>(worksheet);

    const payload = rows.map((row) => {
      const nia = String(row.nia || "")
        .trim()
        .toUpperCase();

      return {
        nia,
        nik: row.nik || "",
        nama: row.nama || "",
        tempat_lahir: row.tempat_lahir || "",
        tanggal_lahir: row.tanggal_lahir || "",
        jenis_kelamin: row.jenis_kelamin || "",
        alamat: row.alamat || "",
        alamat_pondok: row.alamat_pondok || "",
        no_hp: row.no_hp || "",
        tingkatan: row.tingkatan || "",
        tanggal_masuk: row.tanggal_masuk || "",
        status: row.status || "aktif",
        foto: "",
      };
    });

    const { error } = await supabase.from("anggota").insert(payload);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Data anggota berhasil diimport dari Excel.");
    fetchData();

    e.target.value = "";
  }

  const listTingkatan = Array.from(
    new Set(data.map((item) => item.tingkatan).filter(Boolean)),
  );

  const filtered = data.filter((item) => {
    const keyword = search.toLowerCase();

    const cocokSearch =
      item.nama?.toLowerCase().includes(keyword) ||
      item.nia?.toLowerCase().includes(keyword);

    const cocokTingkatan =
      filterTingkatan === "" || item.tingkatan === filterTingkatan;

    return cocokSearch && cocokTingkatan;
  });

  const totalAktif = data.filter((item) => item.status === "aktif").length;
  const totalNonaktif = data.filter(
    (item) => item.status === "nonaktif",
  ).length;
  const totalAkun = data.filter((item) => item.user_id).length;

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      {showAccountForm && selectedAnggota && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-md bg-[#06261f] border border-[#d7b46a]/20 rounded-[1.5rem] md:rounded-[2rem] shadow-2xl overflow-hidden">
            <div className="border-b border-[#d7b46a]/10 px-5 md:px-6 py-4 md:py-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Akun Login
                </p>
                <h2 className="text-lg md:text-xl font-black">
                  Buat Akun Anggota
                </h2>
                <p className="text-emerald-100/50 text-xs md:text-sm mt-1">
                  {selectedAnggota.nama}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAccountForm(false)}
                className="w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-white/5 hover:bg-white/10 transition shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="p-5 md:p-6 space-y-4">
              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  NIA Login
                </label>

                <input
                  required
                  value={accountNia}
                  onChange={(e) => setAccountNia(e.target.value.toUpperCase())}
                  className={inputClass}
                  placeholder="Contoh: PN240001"
                />
              </div>

              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Password
                </label>

                <input
                  type="password"
                  required
                  minLength={6}
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  className={inputClass}
                  placeholder="Minimal 6 karakter"
                />
              </div>

              <div className="bg-[#d7b46a]/10 border border-[#d7b46a]/20 rounded-2xl p-4">
                <p className="text-[#d7b46a] text-xs leading-relaxed">
                  Akun akan dibuat dengan NIA sebagai identitas login anggota.
                </p>
              </div>

              <button
                disabled={accountLoading}
                className="w-full bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-5 py-3 rounded-2xl disabled:opacity-50 transition"
              >
                {accountLoading ? "Membuat akun..." : "Buat Akun"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#06261f] border border-[#d7b46a]/20 rounded-[1.5rem] md:rounded-[2rem] shadow-2xl">
            <div className="sticky top-0 bg-[#06261f]/95 backdrop-blur-xl border-b border-[#d7b46a]/10 px-5 md:px-6 py-4 md:py-5 flex items-center justify-between gap-4 z-10">
              <div>
                <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Form Anggota
                </p>
                <h2 className="text-lg md:text-xl font-black">
                  {editId ? "Edit Data Anggota" : "Tambah Anggota Baru"}
                </h2>
                <p className="text-emerald-100/50 text-xs md:text-sm mt-1">
                  Isi data anggota dengan lengkap dan benar.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 md:p-6">
              <div className="mb-5 md:mb-6 bg-gradient-to-r from-[#d7b46a]/15 to-transparent border border-[#d7b46a]/15 rounded-3xl p-4 md:p-5 flex items-center gap-4">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl overflow-hidden bg-[#d7b46a] flex items-center justify-center text-[#06261f] text-xl md:text-2xl font-black shrink-0">
                  {previewFoto ? (
                    <img
                      src={previewFoto}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitial(form.nama)
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-black text-white text-sm md:text-base truncate">
                    {form.nama || "Nama Anggota"}
                  </h3>
                  <p className="text-xs md:text-sm text-emerald-100/50">
                    NIA: {form.nia || "Belum diisi"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Foto Anggota
                  </label>

                  <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-4 md:p-5 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {previewFoto ? (
                      <img
                        src={previewFoto}
                        alt="Preview Foto"
                        className="w-28 h-28 md:w-32 md:h-32 object-cover rounded-2xl border border-[#d7b46a]/20"
                      />
                    ) : (
                      <div className="w-28 h-28 md:w-32 md:h-32 bg-[#04130f] rounded-2xl border border-[#d7b46a]/20 flex items-center justify-center text-emerald-100/35">
                        Foto
                      </div>
                    )}

                    <div>
                      <label className="inline-flex bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-5 py-3 rounded-2xl cursor-pointer transition text-sm">
                        Pilih Foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            setFotoFile(file);
                            setPreviewFoto(URL.createObjectURL(file));
                          }}
                          className="hidden"
                        />
                      </label>

                      <p className="text-xs text-emerald-100/45 mt-3">
                        Format disarankan JPG/PNG.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Nomor Induk Anggota (NIA) *
                  </label>

                  <input
                    required
                    className={inputClass}
                    placeholder="Masukkan NIA"
                    value={form.nia}
                    onChange={(e) =>
                      setForm({ ...form, nia: e.target.value.toUpperCase() })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    NIK
                  </label>

                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Masukkan NIK"
                    value={form.nik}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nik: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Nama Lengkap *
                  </label>

                  <input
                    required
                    className={inputClass}
                    placeholder="Masukkan nama lengkap"
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Jenis Kelamin
                  </label>

                  <select
                    className={inputClass}
                    value={form.jenis_kelamin}
                    onChange={(e) =>
                      setForm({ ...form, jenis_kelamin: e.target.value })
                    }
                  >
                    <option value="">Pilih jenis kelamin</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Tempat Lahir
                  </label>

                  <input
                    className={inputClass}
                    placeholder="Masukkan tempat lahir"
                    value={form.tempat_lahir}
                    onChange={(e) =>
                      setForm({ ...form, tempat_lahir: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Tanggal Lahir
                  </label>

                  <input
                    type="date"
                    className={inputClass}
                    value={form.tanggal_lahir}
                    onChange={(e) =>
                      setForm({ ...form, tanggal_lahir: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    No HP
                  </label>

                  <input
                    className={inputClass}
                    placeholder="08xxxxxxxxxx"
                    value={form.no_hp}
                    onChange={(e) =>
                      setForm({ ...form, no_hp: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Tingkatan
                  </label>

                  <select
                    className={inputClass}
                    value={form.tingkatan}
                    onChange={(e) =>
                      setForm({ ...form, tingkatan: e.target.value })
                    }
                  >
                    <option value="Sabuk Polos">Sabuk Polos</option>
                    <option value="Putih">Putih</option>
                    <option value="Kuning">Kuning</option>
                    <option value="Merah">Merah</option>
                    <option value="Biru">Biru</option>
                    <option value="Coklat">Coklat</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Tanggal Masuk
                  </label>

                  <input
                    type="date"
                    className={inputClass}
                    value={form.tanggal_masuk}
                    onChange={(e) =>
                      setForm({ ...form, tanggal_masuk: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Status
                  </label>

                  <select
                    className={inputClass}
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Alamat Rumah
                  </label>

                  <textarea
                    className={`${inputClass} min-h-24 resize-none`}
                    placeholder="Masukkan alamat lengkap"
                    value={form.alamat}
                    onChange={(e) =>
                      setForm({ ...form, alamat: e.target.value })
                    }
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Alamat Pondok
                  </label>

                  <textarea
                    className={`${inputClass} min-h-24 resize-none`}
                    placeholder="Masukkan alamat pondok"
                    value={form.alamat_pondok}
                    onChange={(e) =>
                      setForm({ ...form, alamat_pondok: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <button
                  disabled={loading}
                  className="bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-3 rounded-2xl transition disabled:opacity-50"
                >
                  {loading
                    ? "Menyimpan..."
                    : editId
                      ? "Update Data"
                      : "Simpan Data"}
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

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-5 md:px-6 py-5 md:py-10">
        <button
          onClick={() => router.push("/dashboard/pengurus")}
          className="inline-flex items-center gap-2 mb-6 md:mb-8 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
        >
          <span className="text-lg">←</span>
          Kembali ke Dashboard
        </button>

        <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-4 md:gap-5 mb-6 md:mb-8">
          <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[1.5rem] md:rounded-[2.5rem] p-5 md:p-10 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-4 md:px-5 py-2 mb-5 md:mb-6">
              <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
              <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.25em]">
                Data Anggota
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Kelola
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                Anggota Rayon
              </span>
            </h1>

            <p className="text-emerald-100/60 mt-4 md:mt-5 max-w-2xl leading-relaxed text-sm md:text-base">
              Tambah, edit, hapus, buat akun login NIA, dan export laporan
              anggota Pagar Nusa Rayon Annuqayah.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[1.5rem] md:rounded-[2.5rem] p-5 md:p-7 shadow-2xl shadow-black/20 flex flex-col sm:flex-row xl:flex-col sm:items-center xl:items-stretch justify-between gap-4">
            <div>
              <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.25em]">
                Aksi Cepat
              </p>
              <h2 className="text-xl md:text-2xl font-black mt-3 md:mt-4">
                Tambah Anggota Baru
              </h2>
              <p className="text-emerald-100/55 text-xs md:text-sm mt-2 md:mt-3 leading-relaxed">
                Input data anggota baru lengkap dengan NIA, foto, tingkatan, dan
                status keanggotaan.
              </p>
            </div>

            <button
              onClick={openTambahForm}
              className="w-full sm:w-auto xl:w-full bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-3 md:py-4 rounded-2xl shadow-lg shadow-[#d7b46a]/10 transition text-sm"
            >
              + Tambah Anggota
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          {[
            ["Total Anggota", data.length, "Semua anggota"],
            ["Anggota Aktif", totalAktif, "Status aktif"],
            ["Nonaktif", totalNonaktif, "Status nonaktif"],
            ["Akun Login", totalAkun, "Akun NIA aktif"],
          ].map(([title, value, desc]) => (
            <div
              key={title}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 shadow-xl shadow-black/15 backdrop-blur-xl hover:border-[#d7b46a]/40 transition"
            >
              <p className="text-2xl md:text-4xl font-black text-[#d7b46a]">
                {value}
              </p>

              <h2 className="text-xs md:text-sm font-black mt-2">{title}</h2>
              <p className="text-[11px] md:text-xs text-emerald-100/45 mt-1">
                {desc}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 mb-5 backdrop-blur-xl shadow-xl shadow-black/15">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
            <div>
              <p className="text-[#d7b46a] text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.25em]">
                Filter & Export
              </p>
              <h2 className="text-lg md:text-2xl font-black mt-2">
                Cari Data Anggota
              </h2>
              <p className="text-emerald-100/45 text-xs md:text-sm mt-2">
                Cari berdasarkan nama atau NIA, lalu export data sesuai
                tingkatan.
              </p>
            </div>

            <div className="text-xs text-emerald-100/45 bg-white/[0.04] border border-[#d7b46a]/10 rounded-2xl px-4 py-3 w-fit">
              Menampilkan{" "}
              <span className="text-[#d7b46a] font-black">
                {filtered.length}
              </span>{" "}
              data
            </div>
          </div>

          <div className="grid xl:grid-cols-[1fr_260px] gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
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

            <div className="grid grid-cols-2 gap-3">
              <label className="bg-emerald-500/10 hover:bg-emerald-500 border border-emerald-500/20 text-emerald-300 hover:text-[#06261f] font-black rounded-2xl px-4 py-3 transition text-center cursor-pointer text-xs md:text-sm flex items-center justify-center">
                Import Excel
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={importExcel}
                  className="hidden"
                />
              </label>

              <button
                onClick={exportFilterAktif}
                className="bg-[#d7b46a]/10 hover:bg-[#d7b46a] border border-[#d7b46a]/20 text-[#d7b46a] hover:text-[#06261f] font-black rounded-2xl px-4 py-3 transition text-xs md:text-sm"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {listTingkatan.length > 0 && (
          <div className="bg-[#06261f]/60 border border-[#d7b46a]/10 rounded-[1.5rem] p-4 mb-6 backdrop-blur-xl">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <p className="text-[10px] md:text-xs text-emerald-100/45 font-bold uppercase tracking-widest shrink-0">
                Export per Tingkatan:
              </p>

              <div className="flex flex-wrap gap-2">
                {listTingkatan.map((tingkatan) => (
                  <button
                    key={tingkatan}
                    onClick={() => exportPerTingkatan(tingkatan)}
                    className="bg-white/[0.04] hover:bg-[#d7b46a]/10 border border-[#d7b46a]/15 hover:border-[#d7b46a]/40 text-emerald-100/70 hover:text-[#d7b46a] px-4 py-2 rounded-full text-xs font-black transition"
                  >
                    {tingkatan}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="px-4 md:px-5 py-4 md:py-5 border-b border-[#d7b46a]/10">
            <h2 className="text-lg md:text-xl font-black">Daftar Anggota</h2>
            <p className="text-emerald-100/45 text-xs md:text-sm mt-1">
              Menampilkan {filtered.length} dari {data.length} anggota.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-white/[0.04] text-[#d7b46a] uppercase text-xs">
                <tr>
                  <th className="p-4 md:p-5 text-left">Anggota</th>
                  <th className="p-4 md:p-5 text-left">NIA</th>
                  <th className="p-4 md:p-5 text-left">No HP</th>
                  <th className="p-4 md:p-5 text-left">Tingkatan</th>
                  <th className="p-4 md:p-5 text-left">Akun</th>
                  <th className="p-4 md:p-5 text-left">Status</th>
                  <th className="p-4 md:p-5 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-[#d7b46a]/10 hover:bg-white/[0.03] transition"
                  >
                    <td className="p-4 md:p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl overflow-hidden bg-[#d7b46a] flex items-center justify-center text-[#06261f] font-black shrink-0">
                          {item.foto ? (
                            <img
                              src={item.foto}
                              alt={item.nama}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getInitial(item.nama)
                          )}
                        </div>

                        <div>
                          <p className="font-black">{item.nama}</p>
                          <p className="text-xs text-emerald-100/45">
                            {item.nia || "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 md:p-5 text-emerald-100/55">
                      {item.nia || "-"}
                    </td>

                    <td className="p-4 md:p-5 text-emerald-100/55">
                      {item.no_hp || "-"}
                    </td>

                    <td className="p-4 md:p-5 text-emerald-100/55">
                      {item.tingkatan || "-"}
                    </td>

                    <td className="p-4 md:p-5">
                      {item.user_id ? (
                        <span className="bg-[#d7b46a]/10 text-[#d7b46a] border border-[#d7b46a]/20 px-3 py-1 rounded-full text-xs font-bold">
                          Akun Aktif
                        </span>
                      ) : (
                        <span className="bg-white/5 text-emerald-100/45 border border-white/10 px-3 py-1 rounded-full text-xs font-bold">
                          Belum Ada
                        </span>
                      )}
                    </td>

                    <td className="p-4 md:p-5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          item.status === "aktif"
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                            : "bg-red-500/10 text-red-300 border-red-500/20"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4 md:p-5">
                      <div className="flex justify-end flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="bg-[#d7b46a]/10 hover:bg-[#d7b46a] text-[#d7b46a] hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black text-xs md:text-sm"
                        >
                          Edit
                        </button>

                        {!item.user_id ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAnggota(item);
                              setAccountNia(item.nia || "");
                              setAccountPassword("");
                              setShowAccountForm(true);
                            }}
                            className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black text-xs md:text-sm"
                          >
                            Buat Akun
                          </button>
                        ) : (
                          <span className="bg-[#d7b46a]/10 text-[#d7b46a] border border-[#d7b46a]/20 px-4 py-2 rounded-xl text-xs font-bold">
                            Akun Aktif
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="bg-red-500/10 hover:bg-red-500 text-red-300 hover:text-white px-4 py-2 rounded-xl transition font-black text-xs md:text-sm"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-10 text-center text-emerald-100/45"
                    >
                      Data anggota belum ada atau tidak sesuai filter.
                    </td>
                  </tr>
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
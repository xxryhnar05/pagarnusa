"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

type Pelatih = {
  id: string;
  kode_pelatih: string;
  nik: string;
  nama: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  alamat: string;
  alamat_pondok: string;
  no_hp: string;
  tingkatan: string;
  spesialisasi: string;
  jabatan: string;
  status: string;
  email: string;
  user_id: string | null;
  foto: string;
};

const emptyForm = {
  kode_pelatih: "",
  nik: "",
  nama: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "",
  alamat: "",
  alamat_pondok: "",
  no_hp: "",
  tingkatan: "",
  spesialisasi: "",
  jabatan: "",
  status: "aktif",
  email: "",
  foto: "",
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

export default function KelolaPelatih() {
  const router = useRouter();

  const [data, setData] = useState<Pelatih[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewFoto, setPreviewFoto] = useState("");

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [selectedPelatih, setSelectedPelatih] = useState<Pelatih | null>(null);
  const [accountKode, setAccountKode] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountLoading, setAccountLoading] = useState(false);

  const inputClass =
    "w-full bg-[#04130f] border border-[#d7b46a]/15 rounded-2xl px-4 py-3 text-sm text-white outline-none focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 placeholder:text-emerald-100/25 transition";

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data, error } = await supabase
      .from("pelatih")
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
    const fileName = `pelatih-${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("pelatih")
      .upload(fileName, fotoFile);

    if (error) {
      alert("Upload foto gagal: " + error.message);
      return form.foto;
    }

    const { data } = supabase.storage.from("pelatih").getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const fotoUrl = await uploadFoto();
    const cleanKode = form.kode_pelatih.trim().toUpperCase();

    const payload = {
      ...form,
      kode_pelatih: cleanKode,
      email: cleanKode ? `${cleanKode}@pagarnusa.local` : "",
      foto: fotoUrl,
    };

    const query = editId
      ? supabase.from("pelatih").update(payload).eq("id", editId)
      : supabase.from("pelatih").insert([payload]);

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

  function handleEdit(item: Pelatih) {
    setEditId(item.id);

    setForm({
      kode_pelatih: item.kode_pelatih || "",
      nik: item.nik || "",
      nama: item.nama || "",
      tempat_lahir: item.tempat_lahir || "",
      tanggal_lahir: item.tanggal_lahir || "",
      jenis_kelamin: item.jenis_kelamin || "",
      alamat: item.alamat || "",
      alamat_pondok: item.alamat_pondok || "",
      no_hp: item.no_hp || "",
      tingkatan: item.tingkatan || "",
      spesialisasi: item.spesialisasi || "",
      jabatan: item.jabatan || "",
      status: item.status || "aktif",
      email: item.email || "",
      foto: item.foto || "",
    });

    setPreviewFoto(item.foto || "");
    setFotoFile(null);
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus pelatih ini?")) return;

    const { error } = await supabase.from("pelatih").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchData();
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedPelatih) return;

    setAccountLoading(true);

    const res = await fetch("/api/create-pelatih-account", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pelatih_id: selectedPelatih.id,
        kode_pelatih: accountKode.trim().toUpperCase(),
        password: accountPassword,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      alert(result.message);
      setAccountLoading(false);
      return;
    }

    alert("Akun pelatih berhasil dibuat.");

    setShowAccountForm(false);
    setSelectedPelatih(null);
    setAccountKode("");
    setAccountPassword("");
    fetchData();

    setAccountLoading(false);
  }

  function getInitial(name: string) {
    return name ? name.charAt(0).toUpperCase() : "?";
  }

  function openTambahForm() {
    setShowForm(true);
    setEditId(null);
    setForm(emptyForm);
    setFotoFile(null);
    setPreviewFoto("");
  }

  const filtered = data.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.nama?.toLowerCase().includes(keyword) ||
      item.kode_pelatih?.toLowerCase().includes(keyword) ||
      item.spesialisasi?.toLowerCase().includes(keyword)
    );
  });

  const totalAktif = data.filter((item) => item.status === "aktif").length;
  const totalNonaktif = data.filter(
    (item) => item.status === "nonaktif",
  ).length;
  const totalAkun = data.filter((item) => item.user_id).length;

  function exportPDF() {
  const doc = new jsPDF("landscape");

  doc.setFontSize(16);
  doc.text("Laporan Data Pelatih Pagar Nusa", 14, 18);

  doc.setFontSize(11);
  doc.text("Rayon Annuqayah", 14, 26);
  doc.text(`Jumlah Pelatih: ${filtered.length}`, 14, 34);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`, 14, 42);

  autoTable(doc, {
    startY: 50,
    head: [
      [
        "No",
        "Kode",
        "NIK",
        "Nama",
        "No HP",
        "Tingkatan",
        "Spesialisasi",
        "Jabatan",
        "Alamat Rumah",
        "Alamat Pondok",
        "Status",
      ],
    ],
    body: filtered.map((item, index) => [
      index + 1,
      item.kode_pelatih || "-",
      item.nik || "-",
      item.nama || "-",
      item.no_hp || "-",
      item.tingkatan || "-",
      item.spesialisasi || "-",
      item.jabatan || "-",
      item.alamat || "-",
      item.alamat_pondok || "-",
      item.status || "-",
    ]),
    theme: "grid",
    headStyles: {
      fillColor: [215, 180, 106],
      textColor: [6, 38, 31],
      fontStyle: "bold",
    },
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: "linebreak",
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 24 },
      2: { cellWidth: 30 },
      3: { cellWidth: 35 },
      4: { cellWidth: 28 },
      5: { cellWidth: 22 },
      6: { cellWidth: 28 },
      7: { cellWidth: 42 },
      8: { cellWidth: 45 },
      9: { cellWidth: 45 },
      10: { cellWidth: 20 },
    },
  });

  doc.save("laporan-data-pelatih-rayon.pdf");
}

  async function importExcel(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer);
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json<any>(worksheet);

  if (rows.length === 0) {
    alert("File Excel kosong.");
    return;
  }

  const payload = rows.map((row) => {
    const kode = String(row.kode_pelatih || "").trim().toUpperCase();

    return {
      kode_pelatih: kode,
      nik: String(row.nik || "").trim(),
      nama: row.nama || "",
      tempat_lahir: row.tempat_lahir || "",
      tanggal_lahir: row.tanggal_lahir || null,
      jenis_kelamin: row.jenis_kelamin || "",
      alamat: row.alamat || "",
      alamat_pondok: row.alamat_pondok || "",
      no_hp: String(row.no_hp || ""),
      tingkatan: row.tingkatan || "",
      spesialisasi: row.spesialisasi || "",
      jabatan: row.jabatan || "",
      status: row.status || "aktif",
      email: kode ? `${kode}@pagarnusa.local` : "",
    };
  });

  const validPayload = payload.filter((item) => item.kode_pelatih && item.nama);

  if (validPayload.length === 0) {
    alert("Data tidak valid. Pastikan kolom kode_pelatih dan nama terisi.");
    return;
  }

  const { error } = await supabase.from("pelatih").insert(validPayload);

  if (error) {
    alert("Import gagal: " + error.message);
    return;
  }

  alert(`${validPayload.length} data pelatih berhasil diimport.`);
  fetchData();

  e.target.value = "";
}

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      <BatikOrnament />

      {showAccountForm && selectedPelatih && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#06261f] border border-[#d7b46a]/20 rounded-[2rem] shadow-2xl overflow-hidden">
            <div className="border-b border-[#d7b46a]/10 px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Akun Login
                </p>
                <h2 className="text-xl font-black">Buat Akun Pelatih</h2>
                <p className="text-emerald-100/50 text-sm mt-1">
                  {selectedPelatih.nama}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAccountForm(false)}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="p-6 space-y-4">
              <div>
                <label className="text-xs text-emerald-100/55 mb-2 block">
                  Kode Pelatih *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  placeholder="Contoh: PLT001"
                  value={form.kode_pelatih}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      kode_pelatih: e.target.value.toUpperCase(),
                    })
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
                  onChange={(e) => setForm({ ...form, nik: e.target.value })}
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#06261f] border border-[#d7b46a]/20 rounded-[2rem] shadow-2xl">
            <div className="sticky top-0 bg-[#06261f]/95 backdrop-blur-xl border-b border-[#d7b46a]/10 px-6 py-5 flex items-center justify-between z-10">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.22em] mb-2">
                  Form Pelatih
                </p>
                <h2 className="text-xl font-black">
                  {editId ? "Edit Data Pelatih" : "Tambah Pelatih Baru"}
                </h2>
                <p className="text-emerald-100/50 text-sm mt-1">
                  Isi data pelatih dengan lengkap dan benar.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-6 bg-gradient-to-r from-[#d7b46a]/15 to-transparent border border-[#d7b46a]/15 rounded-3xl p-5 flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#d7b46a] flex items-center justify-center text-[#06261f] text-2xl font-black overflow-hidden">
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

                <div>
                  <h3 className="font-black text-white">
                    {form.nama || "Nama Pelatih"}
                  </h3>
                  <p className="text-sm text-emerald-100/50">
                    Kode: {form.kode_pelatih || "Belum diisi"}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Foto Pelatih
                  </label>

                  <div className="bg-white/[0.04] border border-dashed border-[#d7b46a]/20 rounded-3xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-5">
                    {previewFoto ? (
                      <img
                        src={previewFoto}
                        alt="Preview Foto"
                        className="w-32 h-32 object-cover rounded-2xl border border-[#d7b46a]/20"
                      />
                    ) : (
                      <div className="w-32 h-32 bg-[#04130f] rounded-2xl border border-[#d7b46a]/20 flex items-center justify-center text-emerald-100/35">
                        Foto
                      </div>
                    )}

                    <div>
                      <label className="inline-flex bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-5 py-3 rounded-2xl cursor-pointer transition">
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
                    Kode Pelatih *
                  </label>
                  <input
                    required
                    type="text"
                    className={inputClass}
                    placeholder="Masukkan NIP"
                    value={form.kode_pelatih}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        kode_pelatih: e.target.value.toUpperCase(),
                      })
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
                    onChange={(e) => setForm({ ...form, nik: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Nama Lengkap *
                  </label>
                  <input
                    required
                    className={inputClass}
                    placeholder="Masukkan nama lengkap pelatih"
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
                    <option value="">Pilih tingkatan</option>
                    <option value="Hitam">Hitam</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Spesialisasi
                  </label>
                  <select
                    className={inputClass}
                    value={form.spesialisasi}
                    onChange={(e) =>
                      setForm({ ...form, spesialisasi: e.target.value })
                    }
                  >
                    <option value="">Pilih spesialisasi</option>
                    <option value="Seni">Seni</option>
                    <option value="Fisik">Fisik</option>
                    <option value="Tanding">Tanding</option>
                    <option value="Materi">Materi</option>
                    <option value="Senam">Senam</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-emerald-100/55 mb-2 block">
                    Jabatan
                  </label>
                  <select
                    className={inputClass}
                    value={form.jabatan}
                    onChange={(e) =>
                      setForm({ ...form, jabatan: e.target.value })
                    }
                  >
                    <option value="">Tidak ada jabatan</option>
                    <option value="Penanggung jawab sabuk polos">
                      Penanggung jawab sabuk polos
                    </option>
                    <option value="Penanggung jawab sabuk putih">
                      Penanggung jawab sabuk putih
                    </option>
                    <option value="Penanggung jawab sabuk kuning">
                      Penanggung jawab sabuk kuning
                    </option>
                    <option value="Penanggung jawab sabuk merah">
                      Penanggung jawab sabuk merah
                    </option>
                    <option value="Penanggung jawab sabuk biru">
                      Penanggung jawab sabuk biru
                    </option>
                    <option value="Penanggung jawab sabuk coklat">
                      Penanggung jawab sabuk coklat
                    </option>
                  </select>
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
                      setForm({
                        ...form,
                        alamat_pondok: e.target.value,
                      })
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

      <div className="relative z-10 max-w-7xl mx-auto px-5 py-10">
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard/pengurus")}
            className="inline-flex items-center gap-2 mb-8 text-sm text-emerald-100/60 hover:text-[#d7b46a] transition"
          >
            <span className="text-lg">←</span>
            Kembali ke Dashboard
          </button>

          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-5">
            <div className="bg-[#06261f]/75 border border-[#d7b46a]/20 rounded-[2.5rem] p-7 md:p-10 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="inline-flex items-center gap-2 border border-[#d7b46a]/25 bg-[#d7b46a]/10 rounded-full px-5 py-2 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#d7b46a]" />
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                  Data Pelatih
                </p>
              </div>

              <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                Kelola
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
                  Pelatih Rayon
                </span>
              </h1>

              <p className="text-emerald-100/60 mt-5 max-w-2xl leading-relaxed">
                Tambah, edit, hapus, upload foto, dan buat akun login untuk
                pelatih Pagar Nusa Rayon Annuqayah.
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#d7b46a]/15 via-[#06261f]/80 to-[#04130f] border border-[#d7b46a]/20 rounded-[2.5rem] p-7 shadow-2xl shadow-black/20 flex flex-col justify-between">
              <div>
                <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
                  Aksi Cepat
                </p>
                <h2 className="text-2xl font-black mt-4">
                  Tambahkan Pelatih Baru
                </h2>
                <p className="text-emerald-100/55 text-sm mt-3 leading-relaxed">
                  Gunakan tombol ini untuk menambahkan data pelatih baru ke
                  database.
                </p>
              </div>

              <button
                onClick={openTambahForm}
                className="mt-8 bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-4 rounded-2xl shadow-lg shadow-[#d7b46a]/10 transition"
              >
                + Tambah Pelatih
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            ["Total Pelatih", data.length, "Semua data pelatih"],
            ["Pelatih Aktif", totalAktif, "Status aktif"],
            ["Nonaktif", totalNonaktif, "Status nonaktif"],
            ["Akun Login", totalAkun, "Sudah punya akun"],
          ].map(([title, value, desc]) => (
            <div
              key={title}
              className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 md:p-6 shadow-xl shadow-black/15 backdrop-blur-xl hover:border-[#d7b46a]/40 transition"
            >
              <p className="text-3xl md:text-4xl font-black text-[#d7b46a]">
                {value}
              </p>
              <h2 className="text-sm font-black mt-2">{title}</h2>
              <p className="text-xs text-emerald-100/45 mt-1">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] p-5 mb-6 backdrop-blur-xl shadow-xl shadow-black/15">
          <div className="mb-4">
            <p className="text-[#d7b46a] text-xs font-bold uppercase tracking-[0.25em]">
              Pencarian
            </p>
            <h2 className="text-xl font-black mt-2">Cari Data Pelatih</h2>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <input
              placeholder="Cari nama, kode, atau spesialisasi pelatih..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputClass} flex-1`}
            />

            <label className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-[#06261f] border border-emerald-500/20 px-6 py-3 rounded-2xl font-black cursor-pointer transition whitespace-nowrap text-center">
              Import Excel
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={importExcel}
                className="hidden"
              />
            </label>

            <button
              onClick={exportPDF}
              className="bg-[#d7b46a] hover:bg-[#f0cf82] text-[#06261f] font-black px-6 py-3 rounded-2xl transition whitespace-nowrap"
            >
              Export PDF
            </button>
          </div>
        </div>

        <div className="bg-[#06261f]/75 border border-[#d7b46a]/15 rounded-[2rem] overflow-hidden shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="px-5 py-5 border-b border-[#d7b46a]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">Daftar Pelatih</h2>
              <p className="text-emerald-100/45 text-sm mt-1">
                Menampilkan {filtered.length} dari {data.length} pelatih.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.04] text-[#d7b46a] uppercase text-xs">
                <tr>
                  <th className="p-5 text-left">Pelatih</th>
                  <th className="p-5 text-left hidden md:table-cell">Kode</th>
                  <th className="p-5 text-left hidden md:table-cell">No HP</th>
                  <th className="p-5 text-left hidden md:table-cell">
                    Tingkatan
                  </th>
                  <th className="p-5 text-left hidden md:table-cell">Akun</th>
                  <th className="p-5 text-left">Status</th>
                  <th className="p-5 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-[#d7b46a]/10 hover:bg-white/[0.03] transition"
                  >
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl overflow-hidden bg-[#d7b46a] flex items-center justify-center text-[#06261f] font-black">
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
                            {item.kode_pelatih || item.spesialisasi || "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-5 hidden md:table-cell text-emerald-100/55">
                      {item.kode_pelatih || "-"}
                    </td>

                    <td className="p-5 hidden md:table-cell text-emerald-100/55">
                      {item.no_hp || "-"}
                    </td>

                    <td className="p-5 hidden md:table-cell text-emerald-100/55">
                      {item.tingkatan || "-"}
                    </td>

                    <td className="p-5 hidden md:table-cell">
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

                    <td className="p-5">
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

                    <td className="p-5">
                      <div className="flex justify-end flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="bg-[#d7b46a]/10 hover:bg-[#d7b46a] text-[#d7b46a] hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black"
                        >
                          Edit
                        </button>

                        {!item.user_id ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPelatih(item);
                              setAccountKode(item.kode_pelatih || "");
                              setAccountPassword("");
                              setShowAccountForm(true);
                            }}
                            className="bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-[#06261f] px-4 py-2 rounded-xl transition font-black"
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
                          className="bg-red-500/10 hover:bg-red-500 text-red-300 hover:text-white px-4 py-2 rounded-xl transition font-black"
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
                      Data pelatih belum ada.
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

function BatikOrnament() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-[#04130f]" />
      <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_20px_20px,rgba(215,180,106,0.8)_2px,transparent_3px)] bg-[size:46px_46px]" />
      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(135deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%),linear-gradient(45deg,transparent_35%,rgba(215,180,106,0.8)_36%,transparent_38%)] bg-[size:100px_100px]" />
      <div className="absolute -top-40 -left-32 w-[300px] sm:w-[520px] h-[300px] sm:h-[520px] bg-emerald-500/15 rounded-full blur-[100px] sm:blur-[140px]" />
      <div className="absolute top-[30%] -right-40 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] bg-[#d7b46a]/10 rounded-full blur-[120px] sm:blur-[160px]" />
      <div className="absolute bottom-0 left-1/4 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-green-900/20 rounded-full blur-[120px] sm:blur-[160px]" />
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [nia, setNia] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const cleanNia = nia.trim().toUpperCase();
    const internalEmail = `${cleanNia}@pagarnusa.local`;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (error) {
      alert("NIA atau password salah.");
      setLoading(false);
      return;
    }

    const userId = data.user.id;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      alert("Role user tidak ditemukan.");
      setLoading(false);
      return;
    }

    if (profile.role === "pengurus") {
      router.push("/dashboard/pengurus");
    } else if (profile.role === "pelatih") {
      router.push("/dashboard/pelatih");
    } else if (profile.role === "anggota") {
      router.push("/dashboard/anggota");
    } else {
      alert("Role tidak valid.");
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden grid lg:grid-cols-[1fr_460px] font-sans">
      <BatikOrnament />

      {/* SISI KIRI (Hanya muncul di Desktop / LG) */}
      <section className="relative z-10 hidden lg:flex flex-col px-12 py-10 justify-between select-none">
        <Link href="/" className="flex items-center gap-3 w-fit group">
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white/5 border border-[#d7b46a]/20 p-2 backdrop-blur-md group-hover:border-[#d7b46a]/45 transition">
            <img
              src="/logo-pagarnusa.png"
              alt="Logo Pagar Nusa"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform"
            />
          </div>

          <div>
            <h1 className="font-black text-xl tracking-wide">Pagar Nusa</h1>
            <p className="text-xs text-[#d7b46a] font-bold tracking-wider uppercase mt-0.5">
              Rayon Annuqayah
            </p>
          </div>
        </Link>

        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
          <h2 className="text-5xl font-black tracking-tight leading-tight">
            Welcome to
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d7b46a] via-[#f5df9b] to-emerald-300">
              Pagar Nusa Annuqayah
            </span>
          </h2>

          <div className="relative mt-14 group">
            <div className="absolute inset-0 bg-[#d7b46a]/15 blur-[100px] rounded-full group-hover:bg-[#d7b46a]/25 transition-all duration-700" />

            {/* Ilustrasi Card Kompleks */}
            <div className="relative w-[540px] h-[340px] rounded-[2.5rem] bg-[#06261f]/70 border border-[#d7b46a]/20 backdrop-blur-2xl p-8 shadow-2xl shadow-black/40 overflow-hidden">
              <div className="absolute left-10 top-12 w-72 h-52 rounded-3xl bg-[#f5df9b] text-[#06261f] shadow-2xl rotate-[-4deg] hover:rotate-0 transition-transform duration-500 p-6 flex flex-col justify-between">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#06261f]/70" />
                  <span className="w-3 h-3 rounded-full bg-[#06261f]/40" />
                  <span className="w-3 h-3 rounded-full bg-[#06261f]/20" />
                </div>

                <div className="flex-1 flex flex-col justify-center">
                  <div className="h-3.5 w-24 rounded-full bg-[#06261f]/20 mb-3" />
                  <div className="h-24 rounded-2xl bg-gradient-to-br from-[#06261f] to-emerald-900 flex items-center justify-center shadow-lg">
                    <span className="text-4xl font-black text-[#d7b46a] tracking-wider">
                      PN
                    </span>
                  </div>
                </div>
              </div>

              <div className="absolute right-10 top-6 w-44 h-56 rounded-3xl bg-[#04130f] border border-[#d7b46a]/20 text-white shadow-2xl p-5 rotate-[4deg] hover:rotate-0 transition-transform duration-500">
                <div className="w-12 h-12 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center mx-auto text-[#d7b46a] font-black text-lg">
                  ✓
                </div>

                <div className="mt-5 space-y-2">
                  <div className="h-2 w-full rounded-full bg-white/10" />
                  <div className="h-2 w-3/4 rounded-full bg-white/10" />
                </div>

                <div className="mt-6 h-12 rounded-2xl bg-gradient-to-r from-[#d7b46a] to-[#f5df9b]" />
              </div>

              <div className="absolute right-4 bottom-6 w-60 h-24 rounded-3xl bg-white/[0.05] border border-[#d7b46a]/15 backdrop-blur-md shadow-xl p-4 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#d7b46a]/10 border border-[#d7b46a]/20 flex items-center justify-center">
                  <span className="text-[#d7b46a] font-black">PN</span>
                </div>

                <div className="space-y-2 flex-1">
                  <div className="w-20 h-2.5 rounded-full bg-white/30" />
                  <div className="w-28 h-2 rounded-full bg-white/15" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-emerald-100/40 text-center">
          &copy; {new Date().getFullYear()} Pagar Nusa Rayon Annuqayah.
        </p>
      </section>

      {/* SISI KANAN (Form Login - Super Responsif dari HP hingga Desktop) */}
      <section className="relative z-10 bg-[#06261f]/80 border-t lg:border-t-0 lg:border-l border-[#d7b46a]/15 flex items-center justify-center px-4 sm:px-8 py-8 sm:py-12 shadow-[-20px_0_40px_rgba(0,0,0,0.25)] min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm sm:max-w-md mx-auto">
          {/* Header Mobile Logo */}
          <div className="lg:hidden mb-6 sm:mb-10 flex items-center gap-3 bg-white/[0.04] border border-[#d7b46a]/15 p-2.5 sm:p-3 rounded-2xl">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-white/5 border border-[#d7b46a]/20 p-1.5 flex-shrink-0">
              <img
                src="/logo-pagarnusa.png"
                alt="Logo Pagar Nusa"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h1 className="font-black text-base sm:text-lg leading-tight">Pagar Nusa</h1>
              <p className="text-[10px] sm:text-xs text-[#d7b46a] font-bold">
                Rayon Annuqayah
              </p>
            </div>
          </div>

          {/* Teks Judul Login */}
          <div className="mb-6 sm:mb-8">
            <p className="text-[#d7b46a] text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em] mb-1.5 sm:mb-3">
              Login Aplikasi
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-1.5 sm:mb-2">
              Masuk Akun
            </h2>
            <p className="text-emerald-100/55 text-xs sm:text-sm leading-relaxed">
              Login menggunakan NIA yang telah diberikan pengurus.
            </p>
          </div>

          {/* Form Utama */}
          <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-100/55 mb-1.5 sm:mb-2">
                Nomor Induk Anggota / NIA
              </label>
              <input
                type="text"
                required
                placeholder="Masukkan NIA Anda"
                value={nia}
                onChange={(e) => setNia(e.target.value.toUpperCase())}
                className="w-full h-11 sm:h-12 bg-[#04130f] border border-[#d7b46a]/15 rounded-xl sm:rounded-2xl px-3 sm:px-4 text-xs sm:text-sm outline-none placeholder:text-emerald-100/25 focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-100/55 mb-1.5 sm:mb-2">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 sm:h-12 bg-[#04130f] border border-[#d7b46a]/15 rounded-xl sm:rounded-2xl px-3 sm:px-4 text-xs sm:text-sm outline-none placeholder:text-emerald-100/25 focus:border-[#d7b46a]/60 focus:ring-4 focus:ring-[#d7b46a]/10 transition-all"
              />
            </div>

            <button
              disabled={loading}
              className="w-full h-11 sm:h-12 bg-[#d7b46a] hover:bg-[#f0cf82] disabled:bg-neutral-800 text-[#06261f] font-black text-xs sm:text-sm rounded-xl sm:rounded-2xl transition-all duration-300 shadow-lg shadow-[#d7b46a]/10 hover:shadow-[#d7b46a]/20 flex items-center justify-center gap-2 mt-1 sm:mt-2 disabled:cursor-not-allowed disabled:text-gray-500"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-gray-500"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Memproses...</span>
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Footer Form */}
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[#d7b46a]/10 text-center">
            <p className="text-[11px] sm:text-xs text-emerald-100/45 leading-relaxed">
              Belum memiliki akun atau terkendala akses? <br className="hidden sm:inline" />{" "}
              <span className="text-[#d7b46a] font-bold block sm:inline mt-1 sm:mt-0">
                Hubungi pengurus sekretariat rayon.
              </span>
            </p>
          </div>

          {/* Copyright Tambahan khusus Layar Mobile */}
          <p className="text-[10px] text-emerald-100/20 text-center mt-8 lg:hidden">
            &copy; {new Date().getFullYear()} Pagar Nusa Rayon Annuqayah.
          </p>
        </div>
      </section>
    </main>
  );
}
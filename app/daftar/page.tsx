"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, UserRound, Mail, KeyRound } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { configured } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) { setError("Supabase belum dikonfigurasi. Tambahkan URL dan anon key terlebih dahulu."); return; }
    if (password !== confirmPassword) { setError("Konfirmasi password belum sama."); return; }
    setBusy(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { display_name: name.trim() } },
    });
    setBusy(false);
    if (signUpError) { setError(signUpError.message); return; }
    if (data.session) {
      router.replace("/akun");
    } else {
      setMessage("Akun berhasil dibuat. Silakan cek email untuk verifikasi, lalu masuk. Pendaftaran tidak memerlukan persetujuan admin.");
    }
  }

  return <div className="auth-page container">
    <section className="auth-card">
      <div className="auth-icon"><UserRound size={22}/></div>
      <span className="eyebrow">MULAI BELAJAR BERSAMA BALACOCO</span>
      <h1>Buat akun siswamu.</h1>
      <p className="auth-description">Daftar secara mandiri. Akun siswa dibuat otomatis tanpa menunggu persetujuan admin.</p>
      <form className="auth-form" onSubmit={submit}>
        <label>Nama lengkap</label>
        <div className="auth-input-wrap"><UserRound size={17}/><input autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama lengkap"/></div>
        <label>Email</label>
        <div className="auth-input-wrap"><Mail size={17}/><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com"/></div>
        <label>Password</label>
        <div className="auth-input-wrap"><KeyRound size={17}/><input type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter"/></div>
        <label>Ulangi password</label>
        <div className="auth-input-wrap"><KeyRound size={17}/><input type="password" autoComplete="new-password" required minLength={6} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Ulangi password"/></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-success" role="status">{message}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={busy || !configured}>{busy ? "Membuat akun..." : "Daftar sebagai siswa"} <ArrowRight size={16}/></button>
      </form>
      <p className="auth-switch">Sudah punya akun? <Link href="/login">Masuk</Link></p>
      <p className="auth-footnote">Peran siswa ditetapkan otomatis dan tidak dapat diubah dari formulir pendaftaran.</p>
    </section>
  </div>;
}

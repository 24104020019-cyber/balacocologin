"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/akun");
  }, [loading, user, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!supabase) { setError("Supabase belum dikonfigurasi. Tambahkan URL dan anon key terlebih dahulu."); return; }
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) { setError(signInError.message === "Invalid login credentials" ? "Email atau password tidak sesuai." : signInError.message); return; }
    router.replace("/akun");
  }

  return <div className="auth-page container">
    <section className="auth-card">
      <div className="auth-icon"><KeyRound size={22}/></div>
      <span className="eyebrow">BALACOCO STUDENT SPACE</span>
      <h1>Selamat datang kembali.</h1>
      <p className="auth-description">Masuk untuk melanjutkan perjalanan belajarmu dan menyimpan progres di BALACOCO.</p>
      {!configured && <div className="auth-alert">Supabase belum dikonfigurasi. Tambahkan <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di environment Vercel.</div>}
      <form className="auth-form" onSubmit={submit}>
        <label>Email</label>
        <div className="auth-input-wrap"><Mail size={17}/><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com"/></div>
        <label>Password</label>
        <div className="auth-input-wrap"><KeyRound size={17}/><input type="password" autoComplete="current-password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan password"/></div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={busy || !configured}>{busy ? "Memproses..." : "Masuk ke BALACOCO"} <ArrowRight size={16}/></button>
      </form>
      <p className="auth-switch">Belum punya akun? <Link href="/daftar">Daftar sebagai siswa</Link></p>
      <p className="auth-footnote">Admin juga masuk melalui halaman ini menggunakan akun admin.</p>
    </section>
  </div>;
}

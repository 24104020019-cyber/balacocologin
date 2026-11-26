"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth-provider";

export default function AccountPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading || !user) return <div className="container auth-page"><div className="auth-card auth-loading">Memuat akun...</div></div>;
  const isAdmin = profile?.role === "admin";
  return <div className="container account-page">
    <section className="account-card">
      <div className="account-avatar"><UserRound size={28}/></div>
      <span className="eyebrow">AKUN BALACOCO</span>
      <h1>Halo, {profile?.display_name || user.email?.split("@")[0] || "Pengguna"}!</h1>
      <p>{user.email}</p>
      <span className={`role-pill ${isAdmin ? "role-admin" : "role-student"}`}>{isAdmin ? "Administrator" : "Siswa"}</span>
      <div className="account-actions">
        {isAdmin ? <Link href="/admin" className="button button-primary">Buka dashboard admin <ArrowRight size={16}/></Link> : <Link href="/progres" className="button button-primary"><BookOpen size={16}/> Lihat progres belajar</Link>}
        <button className="button button-ghost" onClick={signOut}><LogOut size={16}/> Keluar</button>
      </div>
      {isAdmin && <div className="account-admin-note"><ShieldCheck size={17}/> Akun ini memiliki akses untuk memantau akun dan aktivitas siswa.</div>}
    </section>
  </div>;
}

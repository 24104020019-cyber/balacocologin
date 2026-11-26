"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, BookOpen, Brain, RefreshCw, ShieldAlert, Users } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";

type StudentRow = {
  id: string;
  display_name: string;
  email: string | null;
  created_at: string;
  completed: number;
  quizCount: number;
  averageScore: number | null;
  practiceCount: number;
  flashcards: number;
};

const dateLabel = (value: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  async function loadStudents() {
    if (!supabase || profile?.role !== "admin") return;
    setBusy(true);
    setError("");
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, display_name, email, created_at")
      .eq("role", "student")
      .order("created_at", { ascending: false });
    if (profileError) {
      setError(profileError.message);
      setBusy(false);
      return;
    }
    const profileRows = (profiles ?? []) as Array<Pick<StudentRow, "id" | "display_name" | "email" | "created_at">>;
    const ids = profileRows.map((item) => item.id);
    if (!ids.length) {
      setStudents([]);
      setUpdatedAt(new Date().toISOString());
      setBusy(false);
      return;
    }
    const [lessons, quizzes, practices, cards] = await Promise.all([
      supabase.from("lesson_progress").select("user_id, lesson_id").in("user_id", ids),
      supabase.from("quiz_attempts").select("user_id, score").in("user_id", ids),
      supabase.from("practice_submissions").select("user_id").in("user_id", ids),
      supabase.from("flashcard_reviews").select("user_id, known").in("user_id", ids),
    ]);
    const dataError = lessons.error ?? quizzes.error ?? practices.error ?? cards.error;
    if (dataError) {
      setError(dataError.message);
      setBusy(false);
      return;
    }
    const lessonRows = (lessons.data ?? []) as Array<{ user_id: string; lesson_id: string }>;
    const quizRows = (quizzes.data ?? []) as Array<{ user_id: string; score: number }>;
    const practiceRows = (practices.data ?? []) as Array<{ user_id: string }>;
    const cardRows = (cards.data ?? []) as Array<{ user_id: string; known: boolean }>;
    const rows: StudentRow[] = profileRows.map((student) => {
      const studentQuizzes = quizRows.filter((item) => item.user_id === student.id);
      const total = studentQuizzes.reduce((sum, item) => sum + item.score, 0);
      return {
        ...student,
        completed: lessonRows.filter((item) => item.user_id === student.id).length,
        quizCount: studentQuizzes.length,
        averageScore: studentQuizzes.length ? Math.round(total / studentQuizzes.length) : null,
        practiceCount: practiceRows.filter((item) => item.user_id === student.id).length,
        flashcards: cardRows.filter((item) => item.user_id === student.id && item.known).length,
      };
    });
    setStudents(rows);
    setUpdatedAt(new Date().toISOString());
    setBusy(false);
  }

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (!loading && profile?.role === "admin") void loadStudents();
    // loadStudents is intentionally refreshed only when the signed-in role changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user?.id, profile?.role]);

  if (loading || !user) return <div className="container auth-page"><div className="auth-card auth-loading">Memuat dashboard...</div></div>;
  if (profile?.role !== "admin") return <div className="container page-container"><div className="admin-denied"><ShieldAlert size={28}/><h1>Akses khusus admin</h1><p>Akun ini terdaftar sebagai siswa. Dashboard pemantauan hanya dapat dibuka oleh administrator BALACOCO.</p><p>Jika ini seharusnya akun admin, ubah peran akun melalui SQL Editor Supabase menggunakan instruksi setup.</p></div></div>;

  const totalQuizzes = students.reduce((sum, item) => sum + item.quizCount, 0);
  const activeStudents = students.filter((item) => item.completed || item.quizCount || item.practiceCount || item.flashcards).length;
  const allScores = students.flatMap((item) => item.averageScore === null ? [] : [item.averageScore]);
  const overallAverage = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : null;

  return <div className="container page-container admin-page">
    <div className="page-heading">
      <div><span className="eyebrow">BALACOCO ADMINISTRATION</span><h1>Dashboard siswa</h1><p>Pantau pendaftaran, aktivitas belajar, dan hasil kuis siswa BALACOCO.</p></div>
      <button className="button button-ghost admin-refresh" onClick={() => void loadStudents()} disabled={busy}><RefreshCw size={15} className={busy ? "spin" : ""}/> {busy ? "Memuat..." : "Perbarui data"}</button>
    </div>
    <div className="admin-stat-grid">
      <article className="admin-stat"><span><Users size={18}/></span><small>Total siswa</small><strong>{students.length}</strong></article>
      <article className="admin-stat"><span><Activity size={18}/></span><small>Siswa aktif</small><strong>{activeStudents}</strong></article>
      <article className="admin-stat"><span><Brain size={18}/></span><small>Total percobaan kuis</small><strong>{totalQuizzes}</strong></article>
      <article className="admin-stat"><span><BookOpen size={18}/></span><small>Rata-rata nilai siswa</small><strong>{overallAverage === null ? "—" : `${overallAverage}%`}</strong></article>
    </div>
    <section className="admin-table-card">
      <div className="admin-table-heading"><div><h2>Daftar siswa</h2><p>Akun yang mendaftar otomatis akan muncul di sini.</p></div>{updatedAt && <small>Diperbarui {new Date(updatedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</small>}</div>
      {error && <p className="auth-error">Gagal memuat data: {error}</p>}
      {busy && !students.length ? <div className="admin-empty">Memuat data siswa...</div> : students.length ? <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Siswa</th><th>Terdaftar</th><th>Materi selesai</th><th>Kuis</th><th>Rata-rata nilai</th><th>Latihan</th><th>Flashcard</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><strong>{student.display_name || "Siswa"}</strong><small>{student.email || "Email tidak tersedia"}</small></td><td>{dateLabel(student.created_at)}</td><td>{student.completed}</td><td>{student.quizCount}</td><td>{student.averageScore === null ? "—" : `${student.averageScore}%`}</td><td>{student.practiceCount}</td><td>{student.flashcards}</td></tr>)}</tbody></table></div> : <div className="admin-empty">Belum ada siswa yang mendaftar. Siswa baru akan muncul otomatis setelah membuat akun.</div>}
    </section>
    <p className="admin-privacy-note">Data aktivitas hanya dapat dibaca oleh akun admin. Setiap siswa hanya dapat mengakses data progres miliknya sendiri.</p>
  </div>;
}

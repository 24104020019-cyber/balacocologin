import { supabase } from "@/lib/supabase";

export type LessonQuizResult = {
  bestScore: number;
  lastScore: number;
  attempts: number;
  passed: boolean;
};

export type ProgressData = {
  completedLessons: string[];
  quizScores: number[];
  knownFlashcards: string[];
  practiceScores: number[];
  lessonQuizResults: Record<string, LessonQuizResult>;
};

const KEY = "balacoco-progress-v2";
let activeUserId = "guest";
const inFlightSync = new Set<string>();
const emptyProgress = (): ProgressData => ({
  completedLessons: [], quizScores: [], knownFlashcards: [], practiceScores: [], lessonQuizResults: {},
});
const storageKey = () => activeUserId === "guest" ? KEY : `${KEY}:${activeUserId}`;
const hasActivity = (data: ProgressData) => Boolean(
  data.completedLessons.length || data.quizScores.length || data.knownFlashcards.length || data.practiceScores.length,
);

export function setProgressUser(userId: string | null) {
  if (typeof window === "undefined") return;
  const previousId = activeUserId;
  const previousData = readProgress();
  activeUserId = userId ?? "guest";

  // Preserve activity completed before a student creates their account.
  if (previousId === "guest" && userId && !window.localStorage.getItem(storageKey()) && hasActivity(previousData)) {
    writeProgress(previousData);
  } else {
    window.dispatchEvent(new Event("balacoco-progress"));
  }
}

export function readProgress(): ProgressData {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(storageKey());
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizScores: Array.isArray(parsed.quizScores) ? parsed.quizScores : [],
      knownFlashcards: Array.isArray(parsed.knownFlashcards) ? parsed.knownFlashcards : [],
      practiceScores: Array.isArray(parsed.practiceScores) ? parsed.practiceScores : [],
      lessonQuizResults: parsed.lessonQuizResults && typeof parsed.lessonQuizResults === "object" ? parsed.lessonQuizResults : {},
    };
  } catch {
    return emptyProgress();
  }
}

export function writeProgress(data: ProgressData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(), JSON.stringify(data));
  window.dispatchEvent(new Event("balacoco-progress"));
}

async function currentUserId() {
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

async function reportError(error: { message: string } | null) {
  if (error) console.warn("BALACOCO progress sync:", error.message);
}

async function migrateLocalProgress(userId: string, data: ProgressData) {
  if (!supabase || !hasActivity(data)) return;
  const jobs: PromiseLike<unknown>[] = [];
  if (data.completedLessons.length) {
    jobs.push(supabase.from("lesson_progress").upsert(
      data.completedLessons.map((lesson_id) => ({ user_id: userId, lesson_id })),
      { onConflict: "user_id,lesson_id" },
    ));
  }
  if (data.quizScores.length) {
    jobs.push(supabase.from("quiz_attempts").insert(data.quizScores.map((score) => ({ user_id: userId, score }))));
  }
  if (data.knownFlashcards.length) {
    jobs.push(supabase.from("flashcard_reviews").upsert(
      data.knownFlashcards.map((flashcard_id) => ({ user_id: userId, flashcard_id, known: true })),
      { onConflict: "user_id,flashcard_id" },
    ));
  }
  if (data.practiceScores.length) {
    jobs.push(supabase.from("practice_submissions").insert(
      data.practiceScores.map((score) => ({ user_id: userId, task_id: "migrated-practice", score })),
    ));
  }
  const results = await Promise.all(jobs) as Array<{ error?: { message: string } | null }>;
  results.forEach((result) => { if (result.error) void reportError(result.error); });
}

export async function syncProgressFromCloud() {
  if (!supabase) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || inFlightSync.has(user.id)) return;
  inFlightSync.add(user.id);
  try {
    const [lessons, quizzes, cards, practices] = await Promise.all([
      supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", user.id).order("completed_at", { ascending: true }),
      supabase.from("quiz_attempts").select("lesson_id, score, created_at").eq("user_id", user.id).order("created_at", { ascending: true }),
      supabase.from("flashcard_reviews").select("flashcard_id, known").eq("user_id", user.id),
      supabase.from("practice_submissions").select("score, created_at").eq("user_id", user.id).order("created_at", { ascending: true }),
    ]);
    const firstError = lessons.error ?? quizzes.error ?? cards.error ?? practices.error;
    if (firstError) { await reportError(firstError); return; }

    const hasCloudActivity = Boolean(lessons.data?.length || quizzes.data?.length || cards.data?.length || practices.data?.length);
    if (!hasCloudActivity) {
      await migrateLocalProgress(user.id, readProgress());
      return;
    }

    const lessonQuizResults: Record<string, LessonQuizResult> = {};
    for (const attempt of quizzes.data ?? []) {
      if (!attempt.lesson_id) continue;
      const previous = lessonQuizResults[attempt.lesson_id];
      lessonQuizResults[attempt.lesson_id] = {
        bestScore: Math.max(previous?.bestScore ?? 0, attempt.score),
        lastScore: attempt.score,
        attempts: (previous?.attempts ?? 0) + 1,
        passed: Boolean(previous?.passed) || attempt.score >= 80,
      };
    }
    writeProgress({
      completedLessons: (lessons.data ?? []).map((item) => item.lesson_id),
      quizScores: (quizzes.data ?? []).map((item) => item.score),
      knownFlashcards: (cards.data ?? []).filter((item) => item.known).map((item) => item.flashcard_id),
      practiceScores: (practices.data ?? []).map((item) => item.score),
      lessonQuizResults,
    });
  } finally {
    inFlightSync.delete(user.id);
  }
}

export function completeLesson(id: string) {
  const data = readProgress();
  if (!data.completedLessons.includes(id)) data.completedLessons.push(id);
  writeProgress(data);
  void currentUserId().then((userId) => {
    if (!userId || !supabase) return;
    return supabase.from("lesson_progress").upsert({ user_id: userId, lesson_id: id, completed_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" }).then(({ error }) => reportError(error));
  });
}

export function saveQuizScore(score: number) {
  const data = readProgress();
  data.quizScores.push(score);
  writeProgress(data);
  void currentUserId().then((userId) => {
    if (!userId || !supabase) return;
    return supabase.from("quiz_attempts").insert({ user_id: userId, score }).then(({ error }) => reportError(error));
  });
}

export function saveLessonQuizResult(lessonId: string, score: number, passMark = 80) {
  const data = readProgress();
  const previous = data.lessonQuizResults[lessonId];
  data.lessonQuizResults[lessonId] = {
    bestScore: Math.max(previous?.bestScore ?? 0, score),
    lastScore: score,
    attempts: (previous?.attempts ?? 0) + 1,
    passed: Boolean(previous?.passed) || score >= passMark,
  };
  data.quizScores.push(score);
  writeProgress(data);
  void currentUserId().then((userId) => {
    if (!userId || !supabase) return;
    return supabase.from("quiz_attempts").insert({ user_id: userId, lesson_id: lessonId, score }).then(({ error }) => reportError(error));
  });
}

export function markFlashcardKnown(id: string) {
  const data = readProgress();
  if (!data.knownFlashcards.includes(id)) data.knownFlashcards.push(id);
  writeProgress(data);
  void currentUserId().then((userId) => {
    if (!userId || !supabase) return;
    return supabase.from("flashcard_reviews").upsert({ user_id: userId, flashcard_id: id, known: true, reviewed_at: new Date().toISOString() }, { onConflict: "user_id,flashcard_id" }).then(({ error }) => reportError(error));
  });
}

export function savePracticeScore(score: number, taskId = "practice") {
  const data = readProgress();
  data.practiceScores.push(score);
  writeProgress(data);
  void currentUserId().then((userId) => {
    if (!userId || !supabase) return;
    return supabase.from("practice_submissions").insert({ user_id: userId, task_id: taskId, score }).then(({ error }) => reportError(error));
  });
}

"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { setProgressUser, syncProgressFromCloud } from "@/lib/progress";

type Profile = {
  id: string;
  display_name: string;
  email: string | null;
  role: "student" | "admin";
  created_at: string;
};

type AuthContextValue = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  loading: true,
  configured: Boolean(supabase),
  refreshProfile: async () => undefined,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!supabase) return;
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name, email, role, created_at")
      .eq("id", currentUser.id)
      .maybeSingle();
    setProfile((data as Profile | null) ?? null);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setProgressUser(null);
      setLoading(false);
      return;
    }

    let active = true;
    const applySession = async (session: Session | null) => {
      if (!active) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setProgressUser(currentUser?.id ?? null);
      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      await Promise.all([refreshProfile(), syncProgressFromCloud()]);
      if (active) setLoading(false);
    };

    void supabase.auth.getSession().then(({ data }) => applySession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer Supabase queries until after the auth callback has returned.
      window.setTimeout(() => { void applySession(session); }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [refreshProfile]);

  const value = useMemo(() => ({ user, profile, loading, configured: Boolean(supabase), refreshProfile }), [user, profile, loading, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

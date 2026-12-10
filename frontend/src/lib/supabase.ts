import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let _supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!_supabase) {
    _supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return _supabase;
}

export function getApiBaseUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").trim().replace(/\/+$/, "");
  if (typeof window !== "undefined") {
    const pageHost = window.location.hostname;
    const isLocalPage = pageHost === "localhost" || pageHost === "127.0.0.1";
    const pointsToLocalApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
    if (!isLocalPage && pointsToLocalApi) {
      return "";
    }
  }
  return configured;
}

export type UserProfileData = {
  username: string;
  email: string;
  contact: string;
  address: string;
  preferred_lang?: string;
  email_alerts?: boolean;
  sms_alerts?: boolean;
  dark_mode?: boolean;
};

export type PrescriptionRecord = {
  id: string;
  rx_code?: string;
  date?: string;
  doctor: string;
  condition: string;
  medicines: { name: string; siddhaAlternative: string; frequency: string }[];
  status: string;
};

export async function signInUser(email: string, password: string): Promise<{ ok: boolean; username?: string; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && data.user) {
      const username = (data.user.user_metadata?.username as string) || email.split("@")[0];
      localStorage.setItem(
        "siddha_user_session",
        JSON.stringify({ id: data.user.id, email: data.user.email, username, provider: "supabase" })
      );
      return { ok: true, username };
    }
    if (error) {
      // Fall back to FastAPI auth if backend is configured and reachable
      const apiBase = getApiBaseUrl();
      if (apiBase) {
        try {
          const resp = await fetch(`${apiBase}/api/v1/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          if (resp.ok) {
            const json = await resp.json();
            localStorage.setItem("siddha_access_token", json.access_token);
            localStorage.setItem("siddha_user_session", JSON.stringify({ ...json.user, provider: "fastapi" }));
            return { ok: true, username: json.user.username };
          }
        } catch {
          // Ignore offline backend error and return Supabase error
        }
      }
      return { ok: false, error: error.message };
    }
  }

  // Fallback for static/offline mode
  const username = email.split("@")[0] || "Siddha User";
  localStorage.setItem("siddha_user_session", JSON.stringify({ email, username, provider: "local" }));
  return { ok: true, username };
}

export async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string; needsConfirmation?: boolean }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      localStorage.setItem(
        "siddha_user_session",
        JSON.stringify({ id: data.user.id, email, username, provider: "supabase" })
      );
      localStorage.setItem(
        "siddha_profile",
        JSON.stringify({ username, email, contact: "", address: "" })
      );
      return { ok: true, needsConfirmation: !data.session };
    }
  }

  localStorage.setItem("siddha_user_session", JSON.stringify({ email, username, provider: "local" }));
  localStorage.setItem("siddha_profile", JSON.stringify({ username, email, contact: "", address: "" }));
  return { ok: true };
}

export async function signOutUser(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
  localStorage.removeItem("siddha_user_session");
  localStorage.removeItem("siddha_access_token");
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let _client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!_client) {
    _client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return _client;
}

export function getApiBaseUrl(): string {
  return apiBaseUrl;
}

export type SessionUser = {
  id: string;
  email: string;
  username: string;
  provider: 'supabase' | 'local';
};

export type UserProfile = {
  username: string;
  email: string;
  contact: string;
  address: string;
  preferred_lang: string;
  email_alerts: boolean;
  sms_alerts: boolean;
};

export type PrescriptionMedicine = {
  name: string;
  siddhaAlternative: string;
  frequency: string;
};

export type PrescriptionRecord = {
  id: string;
  rx_code?: string;
  date: string;
  doctor: string;
  condition: string;
  medicines: PrescriptionMedicine[];
  status: string;
};

export type ConsultationRecord = {
  id: string;
  specialist_name: string;
  consultation_type: 'Appointment' | 'Chat' | 'Video';
  scheduled_date: string;
  notes: string;
  status: string;
};

const KEYS = {
  SESSION: 'siddha_user_session',
  PROFILE: 'siddha_profile',
  RX: 'siddha_saved_prescriptions',
  CONSULT: 'siddha_consultations',
};

export const DEFAULT_PRESCRIPTIONS: PrescriptionRecord[] = [
  {
    id: 'RX-10492',
    date: 'Oct 12, 2023',
    doctor: 'Dr. A. Sharma',
    condition: 'Hypertension & Asthma',
    medicines: [
      { name: 'Amlodipine 5mg', siddhaAlternative: 'Sarpagandha', frequency: '1x Daily' },
      { name: 'Salbutamol Inhaler', siddhaAlternative: 'Adathodai', frequency: 'As needed' },
    ],
    status: 'Active',
  },
  {
    id: 'RX-09281',
    date: 'Aug 05, 2023',
    doctor: 'Dr. V. Kumar',
    condition: 'Type 2 Diabetes',
    medicines: [{ name: 'Metformin 500mg', siddhaAlternative: 'Sirukurinjan', frequency: '2x Daily' }],
    status: 'Active',
  },
];

export async function signInUser(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: SessionUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      const fallbackName = (data.user.user_metadata?.username as string) || cleanEmail.split('@')[0];
      const user: SessionUser = {
        id: data.user.id,
        email: data.user.email || cleanEmail,
        username: fallbackName,
        provider: 'supabase',
      };
      await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
      await hydrateProfile(user.id, user.email, fallbackName);
      return { ok: true, user };
    }
  }

  const user: SessionUser = {
    id: `local-${Date.now()}`,
    email: cleanEmail,
    username: cleanEmail.split('@')[0] || 'Siddha User',
    provider: 'local',
  };
  await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  return { ok: true, user };
}

export async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<{ ok: boolean; user?: SessionUser; needsConfirmation?: boolean; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = username.trim() || cleanEmail.split('@')[0];
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { username: cleanName } },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      const user: SessionUser = {
        id: data.user.id,
        email: cleanEmail,
        username: cleanName,
        provider: 'supabase',
      };
      await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
      if (data.session) {
        await hydrateProfile(user.id, cleanEmail, cleanName);
      }
      return { ok: true, user, needsConfirmation: !data.session };
    }
  }

  const user: SessionUser = {
    id: `local-${Date.now()}`,
    email: cleanEmail,
    username: cleanName,
    provider: 'local',
  };
  await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  return { ok: true, user };
}

export async function restoreSession(): Promise<SessionUser | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const username =
          (data.user.user_metadata?.username as string) || data.user.email?.split('@')[0] || 'User';
        const user: SessionUser = {
          id: data.user.id,
          email: data.user.email || '',
          username,
          provider: 'supabase',
        };
        await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
        return user;
      }
    } catch {
      // Fallback to stored cache
    }
  }
  try {
    const raw = await AsyncStorage.getItem(KEYS.SESSION);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export async function signOutUser(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
  await AsyncStorage.multiRemove([KEYS.SESSION, KEYS.PROFILE, KEYS.RX, KEYS.CONSULT]);
}

async function hydrateProfile(userId: string, email: string, fallbackName: string): Promise<UserProfile> {
  const supabase = getSupabaseClient();
  const fallback: UserProfile = {
    username: fallbackName,
    email,
    contact: '',
    address: '',
    preferred_lang: 'en',
    email_alerts: true,
    sms_alerts: true,
  };
  if (!supabase) return fallback;
  try {
    const { data: row } = await supabase.from('profiles').select('*').eq('auth_user_id', userId).maybeSingle();
    if (row) {
      const profile: UserProfile = {
        username: row.username || fallbackName,
        email: row.email || email,
        contact: row.contact || '',
        address: row.address || '',
        preferred_lang: row.preferred_lang || 'en',
        email_alerts: row.email_alerts ?? true,
        sms_alerts: row.sms_alerts ?? true,
      };
      await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
      return profile;
    }
    await supabase
      .from('profiles')
      .upsert({ auth_user_id: userId, username: fallbackName, email }, { onConflict: 'auth_user_id' });
  } catch {
    // Ignore sync error in offline mode
  }
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(fallback));
  return fallback;
}

export async function loadProfile(user: SessionUser): Promise<UserProfile> {
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    return hydrateProfile(user.id, user.email, user.username);
  }
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROFILE);
    if (raw) return JSON.parse(raw) as UserProfile;
  } catch {
    // ignore
  }
  return {
    username: user.username,
    email: user.email,
    contact: '+91 9876543210',
    address: 'Chennai, Tamil Nadu',
    preferred_lang: 'en',
    email_alerts: true,
    sms_alerts: true,
  };
}

export async function saveProfile(user: SessionUser, profile: UserProfile): Promise<boolean> {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    const { error } = await supabase.from('profiles').upsert(
      {
        auth_user_id: user.id,
        username: profile.username,
        email: profile.email || user.email,
        contact: profile.contact,
        address: profile.address,
        preferred_lang: profile.preferred_lang,
        email_alerts: profile.email_alerts,
        sms_alerts: profile.sms_alerts,
      },
      { onConflict: 'auth_user_id' }
    );
    return !error;
  }
  return true;
}

export async function loadPrescriptions(user: SessionUser): Promise<PrescriptionRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    const { data: rows, error } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('auth_user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error && rows) {
      const mapped: PrescriptionRecord[] = rows.map((r) => ({
        id: r.rx_code || r.id,
        rx_code: r.rx_code,
        date: r.created_at ? new Date(r.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
        doctor: r.doctor_name || 'Dr. A. Rajkumar, BSMS',
        condition: r.condition_name,
        medicines: Array.isArray(r.medicines) ? r.medicines : [],
        status: r.status || 'Active',
      }));
      await AsyncStorage.setItem(KEYS.RX, JSON.stringify(mapped));
      return mapped;
    }
  }
  try {
    const raw = await AsyncStorage.getItem(KEYS.RX);
    if (raw) return JSON.parse(raw) as PrescriptionRecord[];
  } catch {
    // ignore
  }
  return DEFAULT_PRESCRIPTIONS;
}

export async function createPrescription(
  user: SessionUser,
  condition: string,
  doctor: string,
  medName: string,
  siddhaAlt: string
): Promise<PrescriptionRecord> {
  const newRx: PrescriptionRecord = {
    id: `RX-${Math.floor(10000 + Math.random() * 90000)}`,
    date: new Date().toLocaleDateString(),
    doctor: doctor.trim() || 'Dr. A. Rajkumar, BSMS',
    condition: condition.trim(),
    medicines: [
      {
        name: medName.trim(),
        siddhaAlternative: siddhaAlt.trim() || 'Thulasi',
        frequency: '1x Daily',
      },
    ],
    status: 'Active',
  };

  const current = await loadPrescriptions(user);
  const next = [newRx, ...current];
  await AsyncStorage.setItem(KEYS.RX, JSON.stringify(next));

  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    await supabase.from('prescriptions').insert({
      rx_code: newRx.id,
      auth_user_id: user.id,
      doctor_name: newRx.doctor,
      condition_name: newRx.condition,
      status: newRx.status,
      medicines: newRx.medicines,
    });
  }
  return newRx;
}

export async function deletePrescription(user: SessionUser, rxId: string): Promise<void> {
  const current = await loadPrescriptions(user);
  const next = current.filter((p) => p.id !== rxId);
  await AsyncStorage.setItem(KEYS.RX, JSON.stringify(next));

  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    await supabase.from('prescriptions').delete().eq('auth_user_id', user.id).eq('rx_code', rxId);
  }
}

export async function loadConsultations(user: SessionUser): Promise<ConsultationRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    const { data: rows, error } = await supabase
      .from('consultations')
      .select('*')
      .eq('auth_user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error && rows) {
      await AsyncStorage.setItem(KEYS.CONSULT, JSON.stringify(rows));
      return rows as ConsultationRecord[];
    }
  }
  try {
    const raw = await AsyncStorage.getItem(KEYS.CONSULT);
    if (raw) return JSON.parse(raw) as ConsultationRecord[];
  } catch {
    // ignore
  }
  return [];
}

export async function bookConsultation(
  user: SessionUser,
  specialistName: string,
  type: 'Appointment' | 'Chat' | 'Video',
  scheduledDate: string,
  notes: string
): Promise<ConsultationRecord> {
  const localRecord: ConsultationRecord = {
    id: `CONS-${Date.now()}`,
    specialist_name: specialistName.trim() || 'Dr. A. Rajkumar, BSMS',
    consultation_type: type,
    scheduled_date: scheduledDate.trim() || '2026-12-15 10:30 AM',
    notes: notes.trim(),
    status: 'Scheduled',
  };

  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    const { data } = await supabase
      .from('consultations')
      .insert({
        auth_user_id: user.id,
        specialist_name: localRecord.specialist_name,
        consultation_type: localRecord.consultation_type,
        scheduled_date: localRecord.scheduled_date,
        notes: localRecord.notes,
      })
      .select()
      .single();
    if (data) {
      return data as ConsultationRecord;
    }
  }
  return localRecord;
}

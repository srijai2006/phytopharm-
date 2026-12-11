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

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 2200
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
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
  dark_mode: boolean;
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

export type ScannedMedicine = {
  allopathy: string;
  dosage: string;
  disease: string;
  siddha: string;
  plant: string;
  confidence: number;
};

export type ScanRecord = {
  id: string;
  date: string;
  time: string;
  source: string;
  imageUri?: string;
  medicines: ScannedMedicine[];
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
  SCANS: 'siddha_scan_history',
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
  {
    id: 'RX-07114',
    date: 'May 20, 2023',
    doctor: 'Dr. S. Nair',
    condition: 'Viral Fever',
    medicines: [
      { name: 'Paracetamol 650mg', siddhaAlternative: 'Nilavembu', frequency: 'SOS' },
      { name: 'Azithromycin 500mg', siddhaAlternative: 'Thulasi', frequency: '1x Daily for 3 days' },
    ],
    status: 'Completed',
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

export async function enterGuestPreview(): Promise<SessionUser> {
  const user: SessionUser = {
    id: 'guest-preview',
    email: 'guest@phytopharm.local',
    username: 'Guest Explorer',
    provider: 'local',
  };
  await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(user));
  return user;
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
  await AsyncStorage.multiRemove([KEYS.SESSION, KEYS.PROFILE, KEYS.RX, KEYS.SCANS, KEYS.CONSULT]);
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
    dark_mode: false,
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
        dark_mode: row.dark_mode ?? false,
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
    address: '123, Siddha Lane, Heritage Park, Chennai - 600001',
    preferred_lang: 'en',
    email_alerts: true,
    sms_alerts: true,
    dark_mode: false,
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
        dark_mode: profile.dark_mode,
      },
      { onConflict: 'auth_user_id' }
    );
    return !error;
  }
  return true;
}

export async function sendSmsReminder(
  email: string,
  phone: string,
  username: string
): Promise<string> {
  if (!apiBaseUrl) {
    return 'Saved reminder locally (Static portal mode)';
  }
  try {
    const response = await fetchWithTimeout(`${apiBaseUrl}/api/v1/notifications/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        phone,
        message: 'Reminder: Your next month report checking is scheduled for the 15th.',
        username,
      }),
    });
    const result = await response.json();
    return result.status === 'dispatched'
      ? `SMS DISPATCHED: Delivering to ${phone}`
      : `SMS ERROR: ${result.message || 'Unknown Error'}`;
  } catch {
    return 'Saved reminder locally (API offline)';
  }
}

export async function searchHerbsApi(token: string): Promise<string | null> {
  if (!apiBaseUrl || token.length < 2) return null;
  try {
    const resp = await fetchWithTimeout(`${apiBaseUrl}/api/v1/herbs/search?q=${encodeURIComponent(token)}`);
    if (!resp.ok) return null;
    const data = await resp.json();
    if (Array.isArray(data.items) && data.items.length > 0) {
      const top = data.items[0];
      return `Live PhytoPharm Database Match: ${top.common_name} (${top.plant_name}, Siddha: ${top.siddha_name}) — Phytochemicals: ${(top.phytochemicals || []).join(', ')}.`;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function analyzeDrugApi(drugQuery: string): Promise<{
  herb: string;
  scientific: string;
  action: string;
  constituents: string;
} | null> {
  if (!apiBaseUrl) return null;
  try {
    const resp = await fetchWithTimeout(
      `${apiBaseUrl}/api/v1/intelligence/analyze-drug/${encodeURIComponent(drugQuery)}`
    );
    if (!resp.ok) return null;
    const apiData = await resp.json();
    if (Array.isArray(apiData.siddha_alternatives) && apiData.siddha_alternatives.length > 0) {
      const alt = apiData.siddha_alternatives[0];
      return {
        herb: `${alt.siddha_name} (${alt.common_name})`,
        scientific: alt.plant_name,
        action: `Therapeutic uses: ${(alt.therapeutic_uses || []).join(', ')}.`,
        constituents: (alt.phytochemicals || []).join(', '),
      };
    }
  } catch {
    // Offline fallback
  }
  return null;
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

export async function loadScanHistory(user: SessionUser): Promise<ScanRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    const { data: rows, error } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('auth_user_id', user.id)
      .neq('source_label', 'Manual Entry')
      .order('created_at', { ascending: false });
    if (!error && rows) {
      const mapped: ScanRecord[] = rows.map((r) => ({
        id: r.rx_code || r.id,
        date: r.created_at ? new Date(r.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
        time: r.created_at ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        source: r.source_label || 'Scanner',
        medicines: Array.isArray(r.medicines)
          ? r.medicines.map((m: { name?: string; siddhaAlternative?: string; frequency?: string }) => ({
              allopathy: m.name || 'Detected Drug',
              dosage: m.frequency || 'As directed',
              disease: r.condition_name || 'General',
              siddha: m.siddhaAlternative || 'Thulasi',
              plant: 'Siddha Botanical',
              confidence: 95,
            }))
          : [],
      }));
      await AsyncStorage.setItem(KEYS.SCANS, JSON.stringify(mapped));
      return mapped;
    }
  }
  try {
    const raw = await AsyncStorage.getItem(KEYS.SCANS);
    if (raw) return JSON.parse(raw) as ScanRecord[];
  } catch {
    // ignore
  }
  return [];
}

export async function saveScanRecord(user: SessionUser, data: ScanRecord): Promise<void> {
  const current = await loadScanHistory(user);
  const next = [data, ...current];
  await AsyncStorage.setItem(KEYS.SCANS, JSON.stringify(next));

  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    await supabase.from('prescriptions').insert({
      rx_code: data.id,
      auth_user_id: user.id,
      condition_name: data.medicines[0]?.disease || 'Scanned Prescription',
      source_label: data.source || 'Scanner',
      status: 'Active',
      medicines: data.medicines.map((m) => ({
        name: m.allopathy,
        siddhaAlternative: m.siddha,
        frequency: m.dosage,
      })),
    });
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
      const current = await loadConsultations(user);
      await AsyncStorage.setItem(KEYS.CONSULT, JSON.stringify(current));
      return data as ConsultationRecord;
    }
  }
  const current = await loadConsultations(user);
  await AsyncStorage.setItem(KEYS.CONSULT, JSON.stringify([localRecord, ...current]));
  return localRecord;
}

export async function cancelConsultation(user: SessionUser, id: string): Promise<void> {
  const current = await loadConsultations(user);
  const next = current.filter((c) => c.id !== id);
  await AsyncStorage.setItem(KEYS.CONSULT, JSON.stringify(next));
  const supabase = getSupabaseClient();
  if (supabase && user.provider === 'supabase') {
    await supabase.from('consultations').delete().eq('auth_user_id', user.id).eq('id', id);
  }
}

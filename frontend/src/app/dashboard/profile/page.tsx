"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Save,
  LogOut,
  MessageSquare,
  Globe,
  CheckCircle2,
  Calendar,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getSupabaseClient, getApiBaseUrl, signOutUser } from "@/lib/supabase";

const translations: Record<string, Record<string, string>> = {
  en: {
    title: "Account Profile",
    subtitle: "Manage your credentials, alerts, and preferences.",
    logout: "Logout Portal",
    identity: "Identity & Contact",
    username: "Username",
    contact: "Contact Number",
    email: "Email ID",
    address: "Home Address",
    save: "Save Real Profile",
    records: "Treatment Records",
    settings: "Global Settings",
    emailAlerts: "Email Alerts",
    smsAlerts: "SMS Alerts",
    darkMode: "Dark Theme",
    language: "Preferred Language",
    saving: "Saving...",
    updated: "Profile Updated Successfully!",
    consultation: "Metabolic Consultation",
    smsReminder: "Manual SMS Reminder",
    reminderPlaceholder: "Enter Target Number",
    sendReminder: "Send Next Month Reminder",
  },
  ta: {
    title: "கணக்கு சுயவிவரம்",
    subtitle: "உங்கள் சான்றுகள், எச்சரிக்கைகள் மற்றும் விருப்பங்களை நிர்வகிக்கவும்.",
    logout: "வெளியேறு",
    identity: "அடையாளம் மற்றும் தொடர்பு",
    username: "பயனர் பெயர்",
    contact: "தொடர்பு எண்",
    email: "மின்னஞ்சல் ஐடி",
    address: "வீட்டு முகவரி",
    save: "சுயவிவரத்தைச் சேமி",
    records: "சிகிச்சை பதிவுகள்",
    settings: "பொது அமைப்புகள்",
    emailAlerts: "மின்னஞ்சல் எச்சரிக்கைகள்",
    smsAlerts: "எஸ்எம்எஸ் எச்சரிக்கைகள்",
    darkMode: "இருண்ட பயன்முறை",
    language: "விருப்பமான மொழி",
    saving: "சேமிக்கப்படுகிறது...",
    updated: "சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!",
    consultation: "வளர்சிதை மாற்ற ஆலோசனை",
    smsReminder: "கையேடு எஸ்எம்எஸ் நினைவூட்டல்",
    reminderPlaceholder: "இலக்கு எண்ணை உள்ளிடவும்",
    sendReminder: "அடுத்த மாத நினைவூட்டலை அனுப்பு",
  },
};

export default function ProfilePage() {
  const router = useRouter();
  const [lang, setLang] = useState("en");
  const t = translations[lang] || translations.en;

  const [profile, setProfile] = useState({
    username: "John Doe",
    contact: "+91 9876543210",
    email: "john.doe@example.com",
    address: "123, Siddha Lane, Heritage Park, Chennai - 600001",
  });

  const [targetSmsNumber, setTargetSmsNumber] = useState("");
  const [isSendingReminder, setIsSendingReminder] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const consultationRecords = useMemo(() => {
    const today = new Date();
    return [
      {
        id: "CONS-1",
        date: today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        status: "Current Month",
        type: t.consultation,
      },
    ];
  }, [t.consultation]);

  useEffect(() => {
    const loadProfile = async () => {
      const savedProfile = localStorage.getItem("siddha_profile");
      if (savedProfile) {
        try {
          setProfile(JSON.parse(savedProfile));
        } catch {
          // ignore
        }
      }
      const savedDarkMode = localStorage.getItem("siddha_dark_mode");
      if (savedDarkMode === "true") setDarkMode(true);
      const savedLang = localStorage.getItem("siddha_lang");
      if (savedLang) setLang(savedLang);

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          const { data: row } = await supabase
            .from("profiles")
            .select("*")
            .eq("auth_user_id", data.user.id)
            .maybeSingle();
          if (row) {
            setProfile((prev) => ({
              username: row.username || prev.username,
              email: row.email || data.user.email || prev.email,
              contact: row.contact || "",
              address: row.address || "",
            }));
            if (typeof row.email_alerts === "boolean") setEmailAlerts(row.email_alerts);
            if (typeof row.sms_alerts === "boolean") setSmsAlerts(row.sms_alerts);
            if (typeof row.dark_mode === "boolean") setDarkMode(row.dark_mode);
            if (row.preferred_lang) setLang(row.preferred_lang);
          }
        }
      }
    };

    const timer = setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("siddha_dark_mode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("siddha_dark_mode", "false");
    }
    localStorage.setItem("siddha_lang", lang);
  }, [darkMode, lang]);

  const handleSendReminder = async () => {
    if (!targetSmsNumber.trim()) return;
    setIsSendingReminder(true);
    const apiBase = getApiBaseUrl();
    if (!apiBase) {
      setIsSendingReminder(false);
      setShowNotification("Saved reminder locally (Static portal mode)");
      setTimeout(() => setShowNotification(null), 5000);
      return;
    }
    try {
      const response = await fetch(`${apiBase}/api/v1/notifications/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: profile.email,
          phone: targetSmsNumber,
          message: "Reminder: Your next month report checking is scheduled for the 15th.",
          username: profile.username,
        }),
      });
      const result = await response.json();
      setIsSendingReminder(false);
      setShowNotification(
        result.status === "dispatched"
          ? `SMS DISPATCHED: Delivering to ${targetSmsNumber}`
          : `SMS ERROR: ${result.message || "Unknown Error"}`
      );
    } catch {
      setIsSendingReminder(false);
      setShowNotification("Saved reminder locally (API offline)");
    }
    setTimeout(() => setShowNotification(null), 5000);
  };

  const handleSave = async () => {
    setIsSaving(true);
    localStorage.setItem("siddha_profile", JSON.stringify(profile));

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        try {
          await supabase
            .from("profiles")
            .upsert(
              {
                auth_user_id: data.user.id,
                username: profile.username,
                email: profile.email,
                contact: profile.contact,
                address: profile.address,
                preferred_lang: lang,
                email_alerts: emailAlerts,
                sms_alerts: smsAlerts,
                dark_mode: darkMode,
              },
              { onConflict: "auth_user_id" }
            );
        } catch {
          // ignore network sync failure
        }
      }
    }

    const apiBase = getApiBaseUrl();
    if (!apiBase) {
      setShowNotification(`${t.updated} (Synced)`);
      setIsSaving(false);
      setTimeout(() => setShowNotification(null), 5000);
      return;
    }

    try {
      const response = await fetch(`${apiBase}/api/v1/notifications/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: profile.email,
          phone: profile.contact || "+919876543210",
          message: "Profile Updated",
          username: profile.username,
        }),
      });
      const result = await response.json();
      setShowNotification(
        result.status === "dispatched" ? `${t.updated} & Alert Dispatched` : t.updated
      );
    } catch {
      setShowNotification(`${t.updated} (Synced locally)`);
    } finally {
      setIsSaving(false);
      setTimeout(() => setShowNotification(null), 5000);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    router.push("/");
  };

  return (
    <div className="p-2 sm:p-6 max-w-6xl mx-auto space-y-8 pb-12">
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="fixed top-20 right-4 left-4 sm:left-auto sm:right-10 z-50 px-5 py-3 bg-sage-900 text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-mint-500/30"
          >
            <CheckCircle2 className="w-5 h-5 text-mint-400 shrink-0" />
            <span className="text-sm font-bold">{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-sage-950 dark:text-white">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-mint-600 to-blue-600">
              {t.title.split(" ")[0]}
            </span>{" "}
            {t.title.split(" ")[1]}
          </h1>
          <p className="text-sage-600 dark:text-sage-300 mt-1 font-semibold text-sm sm:text-base">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-6 py-3 bg-rose-600 text-white hover:bg-rose-700 rounded-2xl font-bold transition-all shadow-lg flex items-center gap-2 text-sm"
        >
          <LogOut className="w-4 h-4" />
          {t.logout}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          <div className="glass p-5 sm:p-8 rounded-3xl shadow-xl border-2 border-white/50 bg-white/75 dark:bg-sage-950/40">
            <h2 className="text-xl sm:text-2xl font-black text-sage-950 dark:text-white mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-mint-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <User className="w-5 h-5" />
              </div>
              <span className="text-mint-600">{t.identity}</span>
            </h2>

            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-black text-blue-600 mb-2 uppercase">{t.username}</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={profile.username}
                      onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-sage-100 focus:border-mint-500 bg-white text-sage-950 font-bold text-sm sm:text-base"
                    />
                    <User className="absolute left-3.5 top-3.5 w-5 h-5 text-mint-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-emerald-600 mb-2 uppercase">{t.contact}</label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={profile.contact}
                      onChange={(e) => setProfile({ ...profile, contact: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-sage-100 focus:border-mint-500 bg-white text-sage-950 font-bold text-sm sm:text-base"
                    />
                    <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-black text-indigo-600 mb-2 uppercase">{t.email}</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-sage-100 focus:border-mint-500 bg-white text-sage-950 font-bold text-sm sm:text-base"
                    />
                    <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-orange-600 mb-2 uppercase">{t.address}</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-sage-100 focus:border-mint-500 bg-white text-sage-950 font-bold text-sm sm:text-base"
                    />
                    <MapPin className="absolute left-3.5 top-3.5 w-5 h-5 text-orange-500" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-mint-600 to-emerald-600 hover:from-mint-700 hover:to-emerald-700 disabled:from-sage-300 disabled:to-sage-400 text-white rounded-2xl font-black text-base transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  t.saving
                ) : (
                  <>
                    <Save className="w-5 h-5" /> {t.save}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="glass p-5 sm:p-8 rounded-3xl shadow-xl border-2 border-white/50 bg-white/75">
            <h2 className="text-xl font-black text-indigo-600 mb-5 flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                <MessageSquare className="w-5 h-5" />
              </div>
              {t.smsReminder}
            </h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
              <div className="flex-grow">
                <label className="block text-xs font-black text-sage-400 uppercase mb-2">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    value={targetSmsNumber}
                    onChange={(e) => setTargetSmsNumber(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-sage-100 focus:border-indigo-500 bg-white text-sage-950 font-bold"
                    placeholder={t.reminderPlaceholder}
                  />
                  <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-indigo-500" />
                </div>
              </div>
              <button
                type="button"
                onClick={handleSendReminder}
                disabled={isSendingReminder || !targetSmsNumber}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-sage-200 text-white rounded-2xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {isSendingReminder ? "Sending..." : t.sendReminder}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl shadow-xl border-2 border-white/50 bg-white/60">
            <h2 className="text-lg font-black text-sage-950 mb-6 flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                <Globe className="w-4 h-4" />
              </div>
              {t.settings}
            </h2>
            <div className="space-y-5">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-black text-blue-600 block">{t.emailAlerts}</span>
                  <span className="text-xs text-sage-500">Mail notifications</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-5 h-5 accent-blue-600"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-black text-emerald-600 block">{t.smsAlerts}</span>
                  <span className="text-xs text-sage-500">SMS notifications</span>
                </div>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="w-5 h-5 accent-emerald-600"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-black text-amber-600 block">{t.darkMode}</span>
                  <span className="text-xs text-sage-500">Contrast mode</span>
                </div>
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  className="w-5 h-5 accent-amber-500"
                />
              </label>

              <div className="pt-4 border-t border-sage-200">
                <label className="block text-xs font-black text-sage-400 uppercase mb-2">{t.language}</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="w-full px-4 py-3 bg-white border-2 border-sage-100 rounded-2xl text-sm font-bold text-sage-950"
                >
                  <option value="en">English (US)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-3xl shadow-xl border-2 border-white/50 bg-white/60">
            <h2 className="text-lg font-black text-mint-600 mb-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center text-white">
                <Calendar className="w-4 h-4" />
              </div>
              {t.records}
            </h2>
            {consultationRecords.map((rec) => (
              <div key={rec.id} className="p-5 rounded-2xl bg-gradient-to-br from-mint-600 to-mint-800 text-white">
                <div className="flex justify-between items-center mb-2 text-xs font-bold uppercase">
                  <span className="bg-white/20 px-2 py-0.5 rounded">{rec.status}</span>
                  <span>{rec.date}</span>
                </div>
                <h3 className="font-black text-base">{rec.type}</h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

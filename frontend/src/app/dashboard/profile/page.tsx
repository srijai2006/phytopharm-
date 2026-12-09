"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Save, 
  LogOut, 
  Bell, 
  MessageSquare, 
  Moon, 
  Sun, 
  Globe, 
  CheckCircle2, 
  HelpCircle,
  Activity,
  History,
  Calendar,
  Send
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const translations: any = {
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
    concierge: "Siddha Concierge",
    contactSpecialist: "Contact Specialist",
    saving: "Saving...",
    updated: "Profile Updated Successfully!",
    smsSent: "Real SMS Alert Sent to",
    emailSent: "Real Email Alert Sent to",
    consultation: "Metabolic Consultation",
    smsReminder: "Manual SMS Reminder",
    reminderPlaceholder: "Enter Target Number",
    sendReminder: "Send Next Month Reminder"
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
    concierge: "சித்த உதவியாளர்",
    contactSpecialist: "நிபுணரைத் தொடர்பு கொள்ளவும்",
    saving: "சேமிக்கப்படுகிறது...",
    updated: "சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!",
    smsSent: "உண்மையான எஸ்எம்எஸ் அனுப்பப்பட்டது",
    emailSent: "உண்மையான மின்னஞ்சல் அனுப்பப்பட்டது",
    consultation: "வளர்சிதை மாற்ற ஆலோசனை",
    smsReminder: "கையேடு எஸ்எம்எஸ் நினைவூட்டல்",
    reminderPlaceholder: "இலக்கு எண்ணை உள்ளிடவும்",
    sendReminder: "அடுத்த மாத நினைவூட்டலை அனுப்பு"
  }
};

export default function ProfilePage() {
  const router = useRouter();
  
  const [lang, setLang] = useState('en');
  const t = translations[lang] || translations.en;

  const [profile, setProfile] = useState({
    username: 'John Doe',
    contact: '+91 9876543210',
    email: 'john.doe@example.com',
    address: '123, Siddha Lane, Heritage Park, Chennai - 600001'
  });

  // Manual SMS states
  const [targetSmsNumber, setTargetSmsNumber] = useState('');
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [consultationRecords, setConsultationRecords] = useState<any[]>([]);

  useEffect(() => {
    const today = new Date();
    setConsultationRecords([{
      id: `CONS-1`,
      date: today.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      day: today.toLocaleDateString('en-GB', { weekday: 'long' }),
      status: "Current Month",
      type: t.consultation
    }]);
  }, [lang]);

  useEffect(() => {
    const savedProfile = localStorage.getItem('siddha_profile');
    if (savedProfile) setProfile(JSON.parse(savedProfile));

    const savedDarkMode = localStorage.getItem('siddha_dark_mode');
    if (savedDarkMode === 'true') setDarkMode(true);

    const savedLang = localStorage.getItem('siddha_lang');
    if (savedLang) setLang(savedLang);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('siddha_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('siddha_dark_mode', 'false');
    }
    localStorage.setItem('siddha_lang', lang);
  }, [darkMode, lang]);

  const getApiUrl = (path: string) => {
    const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
    return `${baseUrl}${path}`;
  };

  const handleSendReminder = async () => {
    if (!targetSmsNumber) return;
    setIsSendingReminder(true);
    
    try {
      const apiUrl = getApiUrl('/api/v1/notifications/send');
      console.log("Sending to:", apiUrl);
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          phone: targetSmsNumber,
          message: "Reminder: Your next month report checking is scheduled for the 15th. Please visit the portal for details.",
          username: profile.username
        })
      });
      
      const result = await response.json();
      setIsSendingReminder(false);
      
      if (result.status === "dispatched") {
        setShowNotification(`SMS DISPATCHED: Delivering to ${targetSmsNumber}...`);
      } else {
        setShowNotification(`SMS ERROR: ${result.message || 'Unknown Error'}`);
      }
      setTimeout(() => setShowNotification(null), 6000);
    } catch (error) {
      console.error("SMS Dispatch Failed:", error);
      setIsSendingReminder(false);
      setShowNotification("CRITICAL ERROR: Connection Timeout");
      setTimeout(() => setShowNotification(null), 6000);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    localStorage.setItem('siddha_profile', JSON.stringify(profile));
    
    try {
      const apiUrl = getApiUrl('/api/v1/notifications/send');
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          phone: profile.contact,
          message: "Profile Updated",
          username: profile.username
        })
      });
      
      const result = await response.json();
      setIsSaving(false);
      
      if (result.status === "dispatched") {
        setShowNotification(`${t.updated} & Alert Dispatched`);
      } else {
        setShowNotification(`ALERT: ${result.message}`);
      }
      setTimeout(() => setShowNotification(null), 8000);
    } catch (error) {
      setIsSaving(false);
      setShowNotification("NETWORK ERROR: Server Offline");
      setTimeout(() => setShowNotification(null), 4000);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 pb-20">
      
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 right-10 z-50 px-6 py-3 bg-sage-900 text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-mint-500/30"
          >
            <CheckCircle2 className="w-5 h-5 text-mint-400" />
            <span className="text-sm font-black">{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-sage-950 dark:text-white">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-mint-600 to-blue-600">{t.title.split(' ')[0]}</span> {t.title.split(' ')[1]}
          </h1>
          <p className="text-sage-600 dark:text-sage-300 mt-2 font-bold text-lg">{t.subtitle}</p>
        </div>
        <button 
          onClick={() => router.push('/')}
          className="px-8 py-4 bg-rose-600 text-white hover:bg-rose-700 rounded-2xl font-black transition-all shadow-xl shadow-rose-500/20 flex items-center gap-2 transform hover:scale-105 active:scale-95"
        >
          <LogOut className="w-6 h-6" />
          {t.logout}
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          
          <motion.div className="glass p-10 rounded-[3rem] shadow-xl border-2 border-white/50 bg-white/60 dark:bg-sage-950/40 dark:border-sage-800">
            <h2 className="text-2xl font-black text-sage-950 dark:text-white mb-10 flex items-center gap-4">
              <div className="w-12 h-12 bg-mint-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-mint-500/30"><User className="w-6 h-6" /></div>
              <span className="text-mint-600">{t.identity}</span>
            </h2>
            
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-black text-blue-600 dark:text-blue-400 mb-3 uppercase tracking-tighter">{t.username}</label>
                  <div className="relative">
                    <input type="text" value={profile.username} onChange={(e) => setProfile({...profile, username: e.target.value})} className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-sage-100 dark:border-sage-800 focus:border-mint-500 focus:ring-0 bg-white dark:bg-sage-900 text-sage-950 dark:text-white font-black text-lg transition-all shadow-inner" />
                    <User className="absolute left-5 top-5 w-6 h-6 text-mint-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-black text-emerald-600 dark:text-emerald-400 mb-3 uppercase tracking-tighter">{t.contact}</label>
                  <div className="relative">
                    <input type="tel" value={profile.contact} onChange={(e) => setProfile({...profile, contact: e.target.value})} className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-sage-100 dark:border-sage-800 focus:border-mint-500 focus:ring-0 bg-white dark:bg-sage-900 text-sage-950 dark:text-white font-black text-lg transition-all shadow-inner" />
                    <Phone className="absolute left-5 top-5 w-6 h-6 text-emerald-500" />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-black text-indigo-600 dark:text-indigo-400 mb-3 uppercase tracking-tighter">{t.email}</label>
                  <div className="relative">
                    <input type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-sage-100 dark:border-sage-800 focus:border-mint-500 focus:ring-0 bg-white dark:bg-sage-900 text-sage-950 dark:text-white font-black text-lg transition-all shadow-inner" />
                    <Mail className="absolute left-5 top-5 w-6 h-6 text-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-black text-orange-600 dark:text-orange-400 mb-3 uppercase tracking-tighter">{t.address}</label>
                  <div className="relative">
                    <input type="text" value={profile.address} onChange={(e) => setProfile({...profile, address: e.target.value})} className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-sage-100 dark:border-sage-800 focus:border-mint-500 focus:ring-0 bg-white dark:bg-sage-900 text-sage-950 dark:text-white font-black text-lg transition-all shadow-inner" />
                    <MapPin className="absolute left-5 top-5 w-6 h-6 text-orange-500" />
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button onClick={handleSave} disabled={isSaving} className="w-full md:w-auto px-12 py-5 bg-gradient-to-r from-mint-600 to-emerald-600 hover:from-mint-700 hover:to-emerald-700 disabled:from-sage-300 disabled:to-sage-400 text-white rounded-[2rem] font-black text-xl transition-all shadow-2xl shadow-emerald-500/30 flex items-center justify-center gap-3 transform hover:scale-105 active:scale-95">
                  {isSaving ? t.saving : <><Save className="w-6 h-6" /> {t.save}</>}
                </button>
              </div>
            </div>
          </motion.div>

          {/* MANUAL SMS REMINDER SECTION */}
          <div className="glass p-10 rounded-[3rem] shadow-xl border-2 border-white/50 bg-white/60 dark:bg-sage-950/40">
            <h2 className="text-2xl font-black text-indigo-600 mb-8 flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600"><MessageSquare className="w-6 h-6" /></div>
              {t.smsReminder}
            </h2>
            <div className="flex flex-col md:flex-row items-end gap-6">
               <div className="flex-grow w-full">
                  <label className="block text-xs font-black text-sage-400 uppercase mb-2 tracking-widest">Phone Number</label>
                  <div className="relative">
                    <input 
                      type="tel" 
                      value={targetSmsNumber}
                      onChange={(e) => setTargetSmsNumber(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-sage-100 dark:border-sage-800 focus:border-indigo-500 focus:ring-0 bg-white dark:bg-sage-900 text-sage-950 dark:text-white font-black transition-all shadow-inner"
                      placeholder={t.reminderPlaceholder}
                    />
                    <Phone className="absolute left-4 top-4 w-5 h-5 text-indigo-500" />
                  </div>
               </div>
               <button 
                onClick={handleSendReminder}
                disabled={isSendingReminder || !targetSmsNumber}
                className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-sage-200 text-white rounded-2xl font-black transition-all shadow-lg flex items-center gap-2"
               >
                 {isSendingReminder ? "Sending..." : <><Send className="w-5 h-5" /> {t.sendReminder}</>}
               </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="glass p-8 rounded-[3rem] shadow-xl border-2 border-white/50 bg-white/40 dark:bg-sage-950/40">
            <h2 className="text-xl font-black text-sage-950 dark:text-white mb-8 flex items-center gap-4">
               <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-500/30"><Globe className="w-5 h-5" /></div>
               {t.settings}
            </h2>
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div><h4 className="text-md font-black text-blue-600 dark:text-blue-400">{t.emailAlerts}</h4><p className="text-xs text-sage-500 font-bold">Mail notifications</p></div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
                  <div className="w-14 h-7 bg-sage-200 dark:bg-sage-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-6 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div><h4 className="text-md font-black text-emerald-600 dark:text-emerald-400">{t.smsAlerts}</h4><p className="text-xs text-sage-500 font-bold">SMS notifications</p></div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={smsAlerts} onChange={(e) => setSmsAlerts(e.target.checked)} />
                  <div className="w-14 h-7 bg-sage-200 dark:bg-sage-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-6 after:transition-all peer-checked:bg-emerald-600 shadow-inner"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div><h4 className="text-md font-black text-amber-600 dark:text-amber-400">{t.darkMode}</h4><p className="text-xs text-sage-500 font-bold">Contrast mode</p></div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />
                  <div className="w-14 h-7 bg-sage-200 dark:bg-sage-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-6 after:transition-all peer-checked:bg-amber-500 shadow-inner"></div>
                </label>
              </div>
              <div className="pt-8 border-t-2 border-sage-100 dark:border-sage-800">
                <label className="block text-xs font-black text-sage-400 uppercase mb-3 tracking-widest">{t.language}</label>
                <select value={lang} onChange={(e) => setLang(e.target.value)} className="w-full px-5 py-4 bg-white dark:bg-sage-900 border-2 border-sage-100 dark:border-sage-800 rounded-2xl text-md font-black text-sage-950 dark:text-white focus:border-mint-500 transition-all shadow-md">
                  <option value="en">English (US)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* CONSULTATION SUMMARY */}
          <div className="glass p-8 rounded-[3rem] shadow-xl border-2 border-white/50 bg-white/40 dark:bg-sage-950/40">
            <h2 className="text-xl font-black text-mint-600 mb-6 flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg"><Calendar className="w-5 h-5" /></div>
              {t.records}
            </h2>
            {consultationRecords.map((rec) => (
              <div key={rec.id} className="p-6 rounded-[2rem] bg-gradient-to-br from-mint-600 to-mint-800 text-white">
                <div className="flex justify-between items-center mb-3 text-xs font-black uppercase tracking-widest">
                  <span className="bg-white/20 px-2 py-1 rounded">{rec.status}</span>
                  <span>{rec.date}</span>
                </div>
                <h3 className="font-black text-lg">{rec.type}</h3>
              </div>
            ))}
          </div>

         </div>
       </div>
     </div>
  );
}

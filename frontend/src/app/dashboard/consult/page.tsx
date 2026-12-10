"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, MessageSquare, Video, FileText, ArrowRight, CheckCircle2, X, Trash2 } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

type ConsultationRecord = {
  id: string;
  specialist_name: string;
  consultation_type: string;
  scheduled_date: string;
  notes?: string;
  status: string;
};

export default function ConsultPage() {
  const [modalType, setModalType] = useState<"Appointment" | "Chat" | "Video" | null>(null);
  const [specialist, setSpecialist] = useState("Dr. A. Rajkumar, BSMS");
  const [dateStr, setDateStr] = useState("2026-12-15 10:30 AM");
  const [notes, setNotes] = useState("");
  const [bookedMsg, setBookedMsg] = useState<string | null>(null);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);

  useEffect(() => {
    const loadConsultations = async () => {
      const saved = localStorage.getItem("siddha_consultations");
      if (saved) {
        try {
          setConsultations(JSON.parse(saved));
        } catch {
          // ignore
        }
      }
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          const { data: rows, error } = await supabase
            .from("consultations")
            .select("*")
            .eq("auth_user_id", data.user.id)
            .order("created_at", { ascending: false });
          if (!error && rows) {
            setConsultations(rows as ConsultationRecord[]);
            localStorage.setItem("siddha_consultations", JSON.stringify(rows));
          }
        }
      }
    };
    const timer = setTimeout(() => {
      void loadConsultations();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalType) return;

    const record: ConsultationRecord = {
      id: `CONS-${Date.now()}`,
      specialist_name: specialist,
      consultation_type: modalType,
      scheduled_date: dateStr,
      notes,
      status: "Scheduled",
    };

    const next = [record, ...consultations];
    setConsultations(next);
    localStorage.setItem("siddha_consultations", JSON.stringify(next));

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const { data: inserted } = await supabase
          .from("consultations")
          .insert({
            auth_user_id: data.user.id,
            specialist_name: specialist,
            consultation_type: modalType,
            scheduled_date: dateStr,
            notes,
          })
          .select()
          .single();
        if (inserted) {
          const updated = [inserted as ConsultationRecord, ...consultations];
          setConsultations(updated);
          localStorage.setItem("siddha_consultations", JSON.stringify(updated));
        }
      }
    }

    setBookedMsg(`${modalType} confirmed with ${specialist} (${dateStr})`);
    setModalType(null);
    setNotes("");
    setTimeout(() => setBookedMsg(null), 5000);
  };

  const handleCancelConsultation = async (id: string) => {
    const next = consultations.filter((c) => c.id !== id);
    setConsultations(next);
    localStorage.setItem("siddha_consultations", JSON.stringify(next));

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await supabase.from("consultations").delete().eq("auth_user_id", data.user.id).eq("id", id);
      }
    }
  };

  return (
    <div className="p-2 sm:p-6 max-w-6xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-sage-900 mb-2">Doctor Consultation</h1>
        <p className="text-sage-600 text-sm sm:text-lg">
          Connect with certified Siddha practitioners for personalized holistic care.
        </p>
      </div>

      {bookedMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 font-bold text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {bookedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <div className="glass p-6 sm:p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-mint-300 bg-white/70 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-mint-100 rounded-2xl flex items-center justify-center text-mint-600 mb-5">
              <Calendar className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-sage-900 mb-2">Book Appointment</h2>
            <p className="text-sm sm:text-base text-sage-600 mb-6 leading-relaxed">
              Schedule an in-person or online consultation with our certified Siddha medical experts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalType("Appointment")}
            className="w-full py-3.5 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
          >
            Book Now <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="glass p-6 sm:p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-blue-300 bg-white/70 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-5">
              <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-sage-900 mb-2">Chat with Doctor</h2>
            <p className="text-sm sm:text-base text-sage-600 mb-6 leading-relaxed">
              Message your assigned Siddha practitioner directly for quick follow-ups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalType("Chat")}
            className="w-full py-3.5 bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
          >
            Start Chat <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="glass p-6 sm:p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-purple-300 bg-white/70 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-5">
              <Video className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-sage-900 mb-2">Video Consultation</h2>
            <p className="text-sm sm:text-base text-sage-600 mb-6 leading-relaxed">
              Join your scheduled live virtual consultation with a practitioner from home.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalType("Video")}
            className="w-full py-3.5 bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
          >
            Join Waiting Room <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="glass p-6 sm:p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-amber-300 bg-white/70 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 mb-5">
              <FileText className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-sage-900 mb-2">Prescription History</h2>
            <p className="text-sm sm:text-base text-sage-600 mb-6 leading-relaxed">
              Access past medical records, dietary recommendations, and Siddha formulations.
            </p>
          </div>
          <Link
            href="/dashboard/saved-prescriptions"
            className="w-full py-3.5 bg-white border border-amber-200 hover:bg-amber-50 text-amber-700 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2"
          >
            View History <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {consultations.length > 0 && (
        <div className="mt-10 space-y-4">
          <h2 className="text-xl font-bold text-sage-900">Scheduled Consultations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {consultations.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white border border-sage-200 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-mint-100 text-mint-700">
                    {item.consultation_type} • {item.status}
                  </span>
                  <h3 className="font-bold text-sage-900 truncate">{item.specialist_name}</h3>
                  <p className="text-xs text-sage-600">{item.scheduled_date}</p>
                  {item.notes && <p className="text-xs text-sage-500 break-words">{item.notes}</p>}
                </div>
                <button
                  type="button"
                  aria-label={`Cancel ${item.specialist_name}`}
                  onClick={() => handleCancelConsultation(item.id)}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-sage-900">Schedule {modalType}</h3>
              <button type="button" onClick={() => setModalType(null)} className="p-1.5 rounded-lg hover:bg-sage-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Specialist</label>
                <select
                  value={specialist}
                  onChange={(e) => setSpecialist(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-sage-200 bg-white"
                >
                  <option>Dr. A. Rajkumar, BSMS</option>
                  <option>Dr. P. Meenakshi, BSMS, MD(S)</option>
                  <option>Dr. S. Karthik, BSMS</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Preferred Slot</label>
                <input
                  type="text"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Symptoms / Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe your symptoms..."
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-bold"
              >
                Confirm {modalType}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

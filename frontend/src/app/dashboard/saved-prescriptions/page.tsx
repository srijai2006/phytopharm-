"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Download, X, FileText } from "lucide-react";
import { getSupabaseClient, PrescriptionRecord } from "@/lib/supabase";

const defaultPrescriptions: PrescriptionRecord[] = [
  {
    id: "RX-10492",
    date: "Oct 12, 2023",
    doctor: "Dr. A. Sharma",
    condition: "Hypertension & Asthma",
    medicines: [
      { name: "Amlodipine 5mg", siddhaAlternative: "Sarpagandha", frequency: "1x Daily" },
      { name: "Salbutamol Inhaler", siddhaAlternative: "Adathodai", frequency: "As needed" },
    ],
    status: "Active",
  },
  {
    id: "RX-09281",
    date: "Aug 05, 2023",
    doctor: "Dr. V. Kumar",
    condition: "Type 2 Diabetes",
    medicines: [
      { name: "Metformin 500mg", siddhaAlternative: "Sirukurinjan", frequency: "2x Daily" },
    ],
    status: "Active",
  },
  {
    id: "RX-07114",
    date: "May 20, 2023",
    doctor: "Dr. S. Nair",
    condition: "Viral Fever",
    medicines: [
      { name: "Paracetamol 650mg", siddhaAlternative: "Nilavembu", frequency: "SOS" },
      { name: "Azithromycin 500mg", siddhaAlternative: "Thulasi", frequency: "1x Daily for 3 days" },
    ],
    status: "Completed",
  },
];

export default function SavedPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>(defaultPrescriptions);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [condition, setCondition] = useState("");
  const [doctor, setDoctor] = useState("Dr. A. Rajkumar, BSMS");
  const [medName, setMedName] = useState("");
  const [siddhaAlt, setSiddhaAlt] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const localSaved = localStorage.getItem("siddha_saved_prescriptions");
      if (localSaved) {
        try {
          setPrescriptions(JSON.parse(localSaved));
        } catch {
          // ignore
        }
      }

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
          const { data: rows, error } = await supabase
            .from("prescriptions")
            .select("*")
            .eq("auth_user_id", userData.user.id)
            .order("created_at", { ascending: false });
          if (!error && rows) {
            const mapped: PrescriptionRecord[] = rows.map((r) => ({
              id: r.rx_code || r.id,
              date: new Date(r.created_at).toLocaleDateString(),
              doctor: r.doctor_name,
              condition: r.condition_name,
              medicines: Array.isArray(r.medicines) ? r.medicines : [],
              status: r.status || "Active",
            }));
            setPrescriptions(mapped);
            localStorage.setItem("siddha_saved_prescriptions", JSON.stringify(mapped));
          }
        }
      }
    };
    loadData();
  }, []);

  const persist = (next: PrescriptionRecord[]) => {
    setPrescriptions(next);
    localStorage.setItem("siddha_saved_prescriptions", JSON.stringify(next));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!condition.trim() || !medName.trim()) return;

    const newRx: PrescriptionRecord = {
      id: `RX-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toLocaleDateString(),
      doctor: doctor.trim() || "Dr. A. Rajkumar, BSMS",
      condition: condition.trim(),
      medicines: [
        {
          name: medName.trim(),
          siddhaAlternative: siddhaAlt.trim() || "Thulasi",
          frequency: "1x Daily",
        },
      ],
      status: "Active",
    };

    const next = [newRx, ...prescriptions];
    persist(next);

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase.from("prescriptions").insert({
          rx_code: newRx.id,
          auth_user_id: userData.user.id,
          doctor_name: newRx.doctor,
          condition_name: newRx.condition,
          status: newRx.status,
          medicines: newRx.medicines,
        });
      }
    }

    setCondition("");
    setMedName("");
    setSiddhaAlt("");
    setShowAddModal(false);
    setToast(`Prescription ${newRx.id} saved.`);
    setTimeout(() => setToast(null), 4000);
  };

  const handleDelete = async (id: string) => {
    const next = prescriptions.filter((p) => p.id !== id);
    persist(next);

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase
          .from("prescriptions")
          .delete()
          .eq("auth_user_id", userData.user.id)
          .eq("rx_code", id);
      }
    }

    setToast(`Removed ${id}`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDownload = (rx: PrescriptionRecord) => {
    setDownloadingId(rx.id);
    const content = JSON.stringify(rx, null, 2);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${rx.id}-report.json`;
    link.click();
    URL.revokeObjectURL(url);
    setTimeout(() => {
      setDownloadingId(null);
      setToast(`Downloaded report for ${rx.id}`);
      setTimeout(() => setToast(null), 3000);
    }, 500);
  };

  return (
    <div className="p-2 sm:p-6 max-w-7xl mx-auto pb-12">
      {toast && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-sage-900 mb-2">Saved Prescriptions</h1>
          <p className="text-sm sm:text-base text-sage-600">
            Securely store scanned prescriptions, track medicine history, and export reports.
          </p>
        </div>
        <button
          type="button"
          data-testid="add-prescription-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-bold transition-all shadow-sm text-sm sm:text-base"
        >
          <Plus className="w-5 h-5" />
          Add Prescription
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {prescriptions.map((rx) => (
          <div
            key={rx.id}
            className="glass p-5 sm:p-6 rounded-3xl border border-sage-200/60 shadow-sm bg-white/75 flex flex-col justify-between relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-sage-200">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-mint-100 text-mint-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sage-900 text-base sm:text-lg">{rx.condition}</h2>
                    <p className="text-xs text-sage-500">
                      {rx.id} • {rx.doctor} • {rx.date}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full font-bold text-xs uppercase ${
                    rx.status === "Active" ? "bg-green-100 text-green-700" : "bg-sage-200 text-sage-700"
                  }`}
                >
                  {rx.status}
                </span>
              </div>

              <div className="space-y-3 mb-5">
                {rx.medicines.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-sage-50 border border-sage-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-sage-900 text-sm">{m.name}</p>
                      <p className="text-xs text-sage-500">{m.frequency}</p>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-mint-100 text-mint-800 text-xs font-bold self-start sm:self-center">
                      Siddha: {m.siddhaAlternative}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleDownload(rx)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-sage-800 hover:bg-sage-900 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                {downloadingId === rx.id ? "Exporting..." : "Download Report"}
              </button>
              <button
                type="button"
                aria-label={`Delete ${rx.id}`}
                onClick={() => handleDelete(rx.id)}
                className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-sage-900">New Prescription Record</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg hover:bg-sage-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Condition</label>
                <input
                  type="text"
                  required
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder="e.g., Type 2 Diabetes"
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Doctor Name</label>
                <input
                  type="text"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Allopathy Medicine</label>
                <input
                  type="text"
                  required
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="e.g., Metformin 500mg"
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-sage-600 uppercase mb-1">Siddha Alternative</label>
                <input
                  type="text"
                  value={siddhaAlt}
                  onChange={(e) => setSiddhaAlt(e.target.value)}
                  placeholder="e.g., Sirukurinjan"
                  className="w-full px-4 py-3 rounded-xl border border-sage-200"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-bold"
              >
                Save Prescription
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

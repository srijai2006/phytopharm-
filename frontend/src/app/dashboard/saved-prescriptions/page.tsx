"use client";

import React, { useState } from 'react';

// Mock data representing stored prescriptions
const mockPrescriptions = [
  {
    id: "RX-10492",
    date: "Oct 12, 2023",
    doctor: "Dr. A. Sharma",
    condition: "Hypertension & Asthma",
    medicines: [
      { name: "Amlodipine 5mg", siddhaAlternative: "Sarpagandha", frequency: "1x Daily" },
      { name: "Salbutamol Inhaler", siddhaAlternative: "Adathodai", frequency: "As needed" }
    ],
    status: "Active"
  },
  {
    id: "RX-09281",
    date: "Aug 05, 2023",
    doctor: "Dr. V. Kumar",
    condition: "Type 2 Diabetes",
    medicines: [
      { name: "Metformin 500mg", siddhaAlternative: "Sirukurinjan", frequency: "2x Daily" }
    ],
    status: "Active"
  },
  {
    id: "RX-07114",
    date: "May 20, 2023",
    doctor: "Dr. S. Nair",
    condition: "Viral Fever",
    medicines: [
      { name: "Paracetamol 650mg", siddhaAlternative: "Nilavembu", frequency: "SOS" },
      { name: "Azithromycin 500mg", siddhaAlternative: "Thulasi", frequency: "1x Daily for 3 days" }
    ],
    status: "Completed"
  }
];

export default function SavedPrescriptionsPage() {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = (id: string) => {
    setDownloadingId(id);
    // Simulate download delay
    setTimeout(() => {
      setDownloadingId(null);
      alert(`Report for prescription ${id} has been successfully downloaded.`);
    }, 1500);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-[calc(100vh-4rem)]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-sage-900 mb-2">Saved Prescriptions</h1>
          <p className="text-sage-600">Securely store your scanned prescriptions, track your medicine history, and generate medical reports.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-bold transition-all shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          Upload New Scan
        </button>
      </div>

      {/* Folders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {mockPrescriptions.map((rx) => (
          <div key={rx.id} className="glass p-6 rounded-3xl border border-sage-200/50 shadow-sm bg-white/50 hover:shadow-md transition-all flex flex-col h-full relative overflow-hidden">
            
            {/* Status Indicator */}
            <div className={`absolute top-0 right-0 px-4 py-1.5 rounded-bl-xl font-bold text-xs uppercase tracking-wider ${rx.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-sage-200 text-sage-600'}`}>
              {rx.status}
            </div>

            {/* Folder Header */}
            <div className="flex items-start gap-4 mb-6 border-b border-sage-200 pb-6">
              <div className="w-14 h-14 bg-mint-100 text-mint-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-sage-900 mb-1">{rx.condition}</h2>
                <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-sage-600">
                  <span className="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    {rx.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    {rx.doctor}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    {rx.id}
                  </span>
                </div>
              </div>
            </div>

            {/* Medicine History */}
            <div className="flex-grow space-y-4 mb-6">
              <h3 className="text-sm font-bold text-sage-500 uppercase tracking-wider mb-3">Medicine History & Siddha Mapping</h3>
              
              <div className="space-y-3">
                {rx.medicines.map((med, idx) => (
                  <div key={idx} className="bg-white/60 p-4 rounded-xl border border-sage-100 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <h4 className="font-bold text-sage-800">{med.name}</h4>
                      <p className="text-sm text-sage-500">{med.frequency}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-mint-50 px-3 py-1.5 rounded-lg border border-mint-100">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-mint-600"><path d="M12 22v-7l-2-2"></path><path d="M17 8v.8A6 6 0 0 1 13.8 14H12l-2 2"></path><path d="M12 22H7a5 5 0 0 1-5-5c0-2 .5-4 2-5l4-3"></path><path d="M22 6.5A5.5 5.5 0 0 0 16.5 1c-1.3 0-2.5.5-3.4 1.4"></path><path d="M17 8c0-1.7-1.3-3-3-3h-1"></path><path d="m13 5 4-4"></path></svg>
                      <span className="text-sm font-medium text-mint-800">{med.siddhaAlternative}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Download Report Button */}
            <div className="mt-auto">
              <button 
                onClick={() => handleDownload(rx.id)}
                disabled={downloadingId === rx.id}
                className="w-full py-3 bg-white border border-sage-200 hover:border-mint-400 hover:bg-mint-50 hover:text-mint-700 disabled:bg-sage-100 disabled:text-sage-400 disabled:border-sage-200 text-sage-700 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2"
              >
                {downloadingId === rx.id ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Generating Report...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Download Medical Report
                  </>
                )}
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

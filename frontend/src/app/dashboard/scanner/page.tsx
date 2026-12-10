"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Camera,
  Search,
  AlertCircle,
  History,
  X,
  Smartphone,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

type ScannedMedicine = {
  allopathy: string;
  dosage: string;
  disease: string;
  siddha: string;
  plant: string;
  confidence: number;
};

type ScanRecord = {
  id: string;
  date: string;
  time: string;
  source: string;
  medicines: ScannedMedicine[];
};

export default function ScannerPage() {
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<ScanRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const loadHistory = async () => {
      const savedHistory = localStorage.getItem("siddha_scan_history");
      if (savedHistory) {
        try {
          setHistory(JSON.parse(savedHistory));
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
            .neq("source_label", "Manual Entry")
            .order("created_at", { ascending: false });
          if (!error && rows && rows.length > 0) {
            const mapped: ScanRecord[] = rows.map((r) => ({
              id: r.rx_code || r.id,
              date: new Date(r.created_at).toLocaleDateString(),
              time: new Date(r.created_at).toLocaleTimeString(),
              source: r.source_label || "Scanner",
              medicines: Array.isArray(r.medicines)
                ? r.medicines.map((m: { name?: string; siddhaAlternative?: string; frequency?: string }) => ({
                    allopathy: m.name || "Detected Drug",
                    dosage: m.frequency || "As directed",
                    disease: r.condition_name || "General",
                    siddha: m.siddhaAlternative || "Thulasi",
                    plant: "Siddha Botanical",
                    confidence: 95,
                  }))
                : [],
            }));
            setHistory(mapped);
            localStorage.setItem("siddha_scan_history", JSON.stringify(mapped));
          }
        }
      }
    };

    const timer = setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const saveToHistory = async (data: ScanRecord) => {
    const newHistory = [data, ...history];
    setHistory(newHistory);
    localStorage.setItem("siddha_scan_history", JSON.stringify(newHistory));
    setIsSaved(true);

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase.from("prescriptions").insert({
          rx_code: data.id,
          auth_user_id: userData.user.id,
          condition_name: data.medicines[0]?.disease || "Scanned Prescription",
          source_label: data.source || "Scanner",
          status: "Active",
          medicines: data.medicines.map((m: ScannedMedicine) => ({
            name: m.allopathy,
            siddhaAlternative: m.siddha,
            frequency: m.dosage,
          })),
        });
      }
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setShowCamera(true);

    if (!navigator.mediaDevices) {
      setCameraError("Camera access not available in this browser.");
      setShowCamera(false);
      return;
    }

    const attempts = [
      { video: { facingMode: { ideal: "environment" } } },
      { video: { facingMode: "user" } },
      { video: true },
    ];

    let success = false;
    for (const constraints of attempts) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", "true");
          await videoRef.current.play();
          success = true;
          break;
        }
      } catch {
        // try next camera constraint
      }
    }

    if (!success) {
      setCameraError("Cannot access camera. Please upload an image or ensure permissions are granted.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        stopCamera();
        processSimulatedScan("Live Scan");
      }
    }
  };

  const processSimulatedScan = (label: string) => {
    setScanning(true);
    setResults(null);
    setIsSaved(false);

    setTimeout(() => {
      setScanning(false);
      const newResult = {
        id: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: label,
        medicines: [
          {
            allopathy: "Amlodipine (5mg)",
            dosage: "1 tablet daily",
            disease: "Hypertension",
            siddha: "Marudham Pattai",
            plant: "Terminalia arjuna",
            confidence: 96,
          },
        ],
      };
      setResults(newResult);
    }, 900);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSimulatedScan(e.target.files[0].name);
    }
  };

  const filteredHistory = history.filter(
    (h) =>
      h.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.medicines.some((m: ScannedMedicine) => m.allopathy.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-sage-900 tracking-tight">
            AI Prescription <span className="text-mint-600">Scanner</span>
          </h1>
          <p className="text-sage-500 mt-1 text-sm sm:text-base">
            Camera scanning, prescription upload, and persistent medical history.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search scans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-sage-200 focus:outline-none focus:ring-2 focus:ring-mint-400 bg-white"
          />
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-sage-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative min-h-[340px] sm:h-[420px] rounded-3xl border-2 border-dashed border-sage-200 bg-white flex flex-col overflow-hidden shadow-sm">
            {showCamera ? (
              <div className="relative h-full min-h-[340px] bg-black">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-6 z-20">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="w-16 h-16 rounded-full bg-white p-1 shadow-lg"
                  >
                    <div className="w-full h-full rounded-full border-4 border-sage-200" />
                  </button>
                </div>
              </div>
            ) : scanning ? (
              <div className="flex-grow flex flex-col items-center justify-center gap-5 p-6">
                <div className="w-14 h-14 border-4 border-mint-200 border-t-mint-600 rounded-full animate-spin" />
                <p className="text-lg font-bold text-sage-900">AI Analysis in Progress</p>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center p-6 sm:p-10 text-center gap-6">
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 bg-white rounded-3xl shadow-md border border-sage-100 flex flex-col items-center justify-center gap-2 text-sage-700 hover:border-mint-400"
                  >
                    <Upload className="w-7 h-7" />
                    <span className="text-xs font-bold">UPLOAD</span>
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="w-24 h-24 bg-mint-600 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-2 text-white hover:bg-mint-700"
                  >
                    <Camera className="w-7 h-7" />
                    <span className="text-xs font-bold">CAMERA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nativeCameraRef.current?.click()}
                    className="w-24 h-24 bg-blue-600 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-2 text-white hover:bg-blue-700"
                  >
                    <Smartphone className="w-7 h-7" />
                    <span className="text-xs font-bold">MOBILE</span>
                  </button>
                </div>
                <div className="max-w-md">
                  <h3 className="text-lg sm:text-xl font-bold text-sage-900">Scan Prescription</h3>
                  <p className="text-xs sm:text-sm text-sage-500 mt-1">
                    Point your camera or upload a photo to find Siddha alternatives.
                  </p>
                </div>
                {cameraError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium border border-red-100 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {cameraError}
                  </div>
                )}
                <input
                  type="file"
                  ref={nativeCameraRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*"
                  capture="environment"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  data-testid="scanner-file-input"
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*"
                />
              </div>
            )}
          </div>

          <AnimatePresence>
            {results && !scanning && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 sm:p-8 rounded-3xl border border-sage-200 bg-white/80 space-y-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-sage-900">Scan Results</h2>
                  <button
                    type="button"
                    onClick={() => saveToHistory(results)}
                    disabled={isSaved}
                    className={`px-5 py-2.5 rounded-xl font-bold text-sm ${
                      isSaved ? "bg-emerald-100 text-emerald-700" : "bg-sage-800 text-white hover:bg-black"
                    }`}
                  >
                    {isSaved ? "Saved" : "Save Analysis"}
                  </button>
                </div>
                {results.medicines.map((med: ScannedMedicine, i: number) => (
                  <div key={i} className="flex flex-col md:flex-row rounded-2xl overflow-hidden border border-sage-100 bg-white shadow-sm">
                    <div className="p-5 md:w-1/2">
                      <p className="text-[10px] font-bold text-rose-500 uppercase mb-1">Detected Drug</p>
                      <h3 className="text-xl font-bold text-sage-900 mb-2">{med.allopathy}</h3>
                      <p className="text-sm text-sage-600">Condition: {med.disease}</p>
                    </div>
                    <div className="p-5 md:w-1/2 bg-mint-50/60">
                      <p className="text-[10px] font-bold text-mint-700 uppercase mb-1">Siddha Alternative</p>
                      <h3 className="text-xl font-bold text-mint-900 mb-1">{med.siddha}</h3>
                      <p className="text-sm text-sage-500 italic">{med.plant}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-3xl border border-sage-200 bg-white/60 min-h-[300px] flex flex-col shadow-sm">
            <h3 className="font-bold text-sage-900 mb-5 flex items-center gap-2">
              <History className="w-5 h-5 text-mint-600" /> Recent Vault
            </h3>
            <div className="space-y-3 overflow-y-auto max-h-[420px] pr-1">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white border border-sage-100 hover:border-mint-200 transition-all cursor-pointer"
                  onClick={() => setResults(item)}
                >
                  <span className="text-[10px] font-bold text-mint-600 uppercase block mb-1">{item.id}</span>
                  <h4 className="font-bold text-sage-900 text-sm">{item.medicines[0].allopathy}</h4>
                </div>
              ))}
              {filteredHistory.length === 0 && <p className="text-center text-sage-400 text-xs">No scans saved yet</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

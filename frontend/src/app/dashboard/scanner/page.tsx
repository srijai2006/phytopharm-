"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileScan, 
  Upload, 
  Camera, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Pill, 
  Leaf,
  History,
  Activity,
  X,
  Trash2,
  ShieldCheck,
  Smartphone
} from 'lucide-react';

export default function ScannerPage() {
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('siddha_scan_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (data: any) => {
    const newHistory = [data, ...history];
    setHistory(newHistory);
    localStorage.setItem('siddha_scan_history', JSON.stringify(newHistory));
    setIsSaved(true);
  };

  const deleteFromHistory = (id: string) => {
    const newHistory = history.filter(h => h.id !== id);
    setHistory(newHistory);
    localStorage.setItem('siddha_scan_history', JSON.stringify(newHistory));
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
      { video: true }
    ];

    let success = false;
    for (const constraints of attempts) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          await videoRef.current.play();
          success = true;
          break;
        }
      } catch (err) {
        console.warn("Attempt failed:", constraints);
      }
    }

    if (!success) {
      setCameraError("Cannot access camera. Please ensure permissions are granted.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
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
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: label,
        medicines: [
          {
            allopathy: "Amlodipine (5mg)",
            dosage: "1 tablet daily",
            disease: "Hypertension",
            siddha: "Marudham Pattai",
            plant: "Terminalia arjuna",
            confidence: 96
          }
        ]
      };
      setResults(newResult);
    }, 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSimulatedScan(e.target.files[0].name);
    }
  };

  const filteredHistory = history.filter(h => 
    h.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    h.medicines.some((m: any) => m.allopathy.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      
      {/* Header (Original Simple Style) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-sage-900 tracking-tight">AI Prescription <span className="text-mint-600">Scanner</span></h1>
          <p className="text-sage-500 mt-1">Camera scanning and persistent medical history.</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Scanner Viewport (Simple Dashed Border) */}
          <div className="relative h-[450px] rounded-[2.5rem] border-2 border-dashed border-sage-200 bg-white flex flex-col overflow-hidden shadow-sm">
            {showCamera ? (
              <div className="relative h-full bg-black">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none flex items-center justify-center">
                   <div className="w-full h-1/2 border-2 border-mint-400/50 rounded-lg"></div>
                </div>

                <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-6 z-20">
                   <button onClick={stopCamera} className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white"><X className="w-6 h-6" /></button>
                   <button onClick={capturePhoto} className="w-20 h-20 rounded-full bg-white p-1 shadow-lg">
                      <div className="w-full h-full rounded-full border-4 border-sage-200"></div>
                   </button>
                   <div className="w-12 h-12"></div>
                </div>
              </div>
            ) : scanning ? (
              <div className="flex-grow flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 border-4 border-mint-200 border-t-mint-600 rounded-full animate-spin" />
                <p className="text-xl font-bold text-sage-900">AI Analysis in Progress</p>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center p-10 text-center gap-8">
                <div className="flex gap-6">
                   <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 bg-white rounded-3xl shadow-md border border-sage-100 flex flex-col items-center justify-center gap-2 text-sage-600 cursor-pointer hover:border-mint-400">
                      <Upload className="w-8 h-8" />
                      <span className="text-xs font-bold">UPLOAD</span>
                   </div>
                   <div onClick={startCamera} className="w-24 h-24 bg-mint-600 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-2 text-white cursor-pointer hover:bg-mint-700">
                      <Camera className="w-8 h-8" />
                      <span className="text-xs font-bold">CAMERA</span>
                   </div>
                   <div onClick={() => nativeCameraRef.current?.click()} className="w-24 h-24 bg-blue-600 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-2 text-white cursor-pointer hover:bg-blue-700">
                      <Smartphone className="w-8 h-8" />
                      <span className="text-xs font-bold">MOBILE</span>
                   </div>
                </div>
                <div className="max-w-md">
                   <h3 className="text-xl font-bold text-sage-900">Scan Prescription</h3>
                   <p className="text-sm text-sage-500 mt-2">Point your camera or upload a photo to find Siddha alternatives.</p>
                </div>
                {cameraError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium border border-red-100 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> {cameraError}
                  </div>
                )}
                <input type="file" ref={nativeCameraRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
              </div>
            )}
          </div>

          <AnimatePresence>
            {results && !scanning && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-8 rounded-[2.5rem] border border-sage-200 bg-white/60 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-sage-900">Scan Results</h2>
                  <button onClick={() => saveToHistory(results)} disabled={isSaved} className={`px-6 py-2 rounded-xl font-bold ${isSaved ? 'bg-emerald-100 text-emerald-700' : 'bg-sage-800 text-white hover:bg-black'}`}>
                    {isSaved ? "Saved" : "Save Analysis"}
                  </button>
                </div>
                {results.medicines.map((med: any, i: number) => (
                  <div key={i} className="flex flex-col md:flex-row rounded-3xl overflow-hidden border border-sage-100 bg-white shadow-sm">
                     <div className="p-6 md:w-1/2">
                        <p className="text-[10px] font-bold text-rose-500 uppercase mb-2">Detected Drug</p>
                        <h3 className="text-2xl font-bold text-sage-900 mb-4">{med.allopathy}</h3>
                        <p className="text-sm text-sage-600">Condition: {med.disease}</p>
                     </div>
                     <div className="p-6 md:w-1/2 bg-mint-50/50">
                        <p className="text-[10px] font-bold text-mint-700 uppercase mb-2">Siddha Alternative</p>
                        <h3 className="text-2xl font-bold text-mint-900 mb-1">{med.siddha}</h3>
                        <p className="text-sm text-sage-500 italic">{med.plant}</p>
                     </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar History (Original Simple Style) */}
        <div className="space-y-6">
           <div className="p-8 rounded-[2.5rem] border border-sage-200 bg-white/40 min-h-[400px] flex flex-col shadow-sm">
              <h3 className="font-bold text-sage-900 mb-6 flex items-center gap-2"><History className="w-5 h-5 text-mint-600" /> Recent Vault</h3>
              <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                 {filteredHistory.map((item) => (
                    <motion.div key={item.id} className="p-4 rounded-2xl bg-white border border-sage-100 hover:border-mint-200 transition-all cursor-pointer" onClick={() => setResults(item)}>
                       <span className="text-[10px] font-bold text-mint-600 uppercase block mb-1">{item.id}</span>
                       <h4 className="font-bold text-sage-900 text-sm">{item.medicines[0].allopathy}</h4>
                    </motion.div>
                 ))}
                 {filteredHistory.length === 0 && <p className="text-center text-sage-300 text-xs">Empty</p>}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}

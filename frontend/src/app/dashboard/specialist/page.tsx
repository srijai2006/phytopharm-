"use client";

import React from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  Clock, 
  Mail, 
  ExternalLink,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';

const specialists = [
  {
    name: "Dr. A. Rajkumar, BSMS",
    address: "Siddha Wellness Center, 45 Gandhi Road, Chennai, Tamil Nadu 600001",
    phone: "+91 98450 12345",
    hours: "09:00 AM - 01:00 PM | 04:00 PM - 08:00 PM",
    email: "dr.rajkumar@siddhawellness.com",
    specialty: "General Medicine & Varmam"
  },
  {
    name: "Dr. P. Meenakshi, BSMS, MD(S)",
    address: "Healing Herbs Clinic, 12 Anna Nagar West, Madurai, Tamil Nadu 625020",
    phone: "+91 88700 99887",
    hours: "10:00 AM - 05:00 PM (Monday to Saturday)",
    email: "meenakshi.siddha@gmail.com",
    specialty: "Pediatrics & Skin Disorders"
  },
  {
    name: "Dr. S. Karthik, BSMS",
    address: "Arignar Anna Siddha Hospital, 102 Mount Road, Tirunelveli, Tamil Nadu 627002",
    phone: "+91 94431 55667",
    hours: "08:30 AM - 01:30 PM (All Days)",
    email: "karthik.s@government-siddha.in",
    specialty: "Chronic Disease Management"
  },
  {
    name: "Dr. V. Lakshmi, BSMS",
    address: "Lotus Siddha Care, 88 RS Road, Erode, Tamil Nadu 638001",
    phone: "+91 77665 44332",
    hours: "04:30 PM - 09:30 PM (Monday - Friday)",
    email: "contact@lotussiddha.com",
    specialty: "Women's Health & Lifestyle"
  },
  {
    name: "Dr. J. Stephen, BSMS, MD(S)",
    address: "Siddha Research Institute, 56 Kanyakumari Main Rd, Nagercoil 629001",
    phone: "+91 99008 87766",
    hours: "11:00 AM - 04:00 PM",
    email: "j.stephen@sri-siddha.org",
    specialty: "Bio-Medical Research & Clinical Siddha"
  }
];

export default function SpecialistPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b-2 border-slate-100 pb-10">
        <div>
          <h1 className="text-4xl font-black text-black tracking-tighter flex items-center gap-3">
             Siddha <span className="text-emerald-600">Specialist Directory</span>
          </h1>
          <p className="text-lg font-bold text-slate-600 mt-2">
             Verified clinical practitioners specializing in traditional Siddha healing.
          </p>
        </div>
        <div className="px-5 py-2 bg-emerald-50 border-2 border-emerald-100 rounded-2xl text-[10px] font-black text-emerald-700 uppercase tracking-widest shadow-sm flex items-center gap-2">
           <ShieldCheck className="w-4 h-4" /> Verified Experts
        </div>
      </div>

      {/* Specialist Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {specialists.map((doc, idx) => (
          <div key={idx} className="bg-white rounded-[3rem] border-2 border-slate-100 shadow-xl overflow-hidden flex flex-col hover:border-emerald-200 hover:shadow-2xl transition-all group">
            
            {/* Doctor Profile Header */}
            <div className="p-8 bg-slate-50 border-b border-slate-100 flex items-center gap-5">
               <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                  <Stethoscope className="w-8 h-8" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-black leading-tight">{doc.name}</h3>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{doc.specialty}</span>
               </div>
            </div>

            {/* Clinical Details */}
            <div className="p-8 space-y-6 flex-grow">
               
               <div className="space-y-4">
                  <div className="flex items-start gap-4">
                     <MapPin className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Clinical Address</p>
                        <p className="text-sm font-bold text-slate-800 leading-snug">{doc.address}</p>
                     </div>
                  </div>

                  <div className="flex items-start gap-4">
                     <Phone className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Clinic Number</p>
                        <p className="text-sm font-black text-black">{doc.phone}</p>
                     </div>
                  </div>

                  <div className="flex items-start gap-4">
                     <Clock className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Visiting Hours</p>
                        <p className="text-sm font-bold text-slate-800 leading-snug">{doc.hours}</p>
                     </div>
                  </div>

                  <div className="flex items-start gap-4">
                     <Mail className="w-5 h-5 text-slate-300 shrink-0 mt-1" />
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                        <p className="text-sm font-black text-blue-600 underline decoration-blue-200 underline-offset-4">{doc.email}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Action Footer */}
            <div className="p-6 bg-slate-900 flex justify-between items-center group-hover:bg-black transition-colors">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Immediate Appointment</span>
               <button className="p-3 bg-white/10 rounded-xl text-white hover:bg-emerald-600 transition-all">
                  <ExternalLink className="w-4 h-4" />
               </button>
            </div>

          </div>
        ))}
      </div>

      {/* Specialist Help Note */}
      <div className="p-10 bg-emerald-50 border-2 border-emerald-100 rounded-[3rem] flex flex-col md:flex-row items-center gap-8">
         <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-xl">
            <User className="w-10 h-10" />
         </div>
         <div className="flex-grow">
            <h4 className="text-2xl font-black text-black tracking-tight mb-1">Can&apos;t find a specialist?</h4>
            <p className="text-lg font-bold text-emerald-800 leading-tight">
               Our AI support team can help you find verified Siddha practitioners in your specific locality.
            </p>
         </div>
         <button className="px-10 py-4 bg-black text-white rounded-2xl font-black text-lg hover:bg-slate-900 transition-all shadow-xl">
            Request Callback
         </button>
      </div>

    </div>
  );
}

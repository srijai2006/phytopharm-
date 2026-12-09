"use client";

import React from 'react';

export default function ConsultPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-bold text-sage-900 mb-3">Doctor Consultation</h1>
          <p className="text-sage-600 text-lg">Connect with certified Siddha practitioners for personalized holistic care.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Book Appointment Card */}
        <div className="glass p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-mint-300 group bg-white/40 flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-mint-100 rounded-2xl flex items-center justify-center text-mint-600 mb-6 group-hover:scale-110 transition-transform shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M8 14h.01"></path><path d="M12 14h.01"></path><path d="M16 14h.01"></path><path d="M8 18h.01"></path><path d="M12 18h.01"></path><path d="M16 18h.01"></path></svg>
            </div>
            <h2 className="text-2xl font-bold text-sage-900 mb-3">Book Appointment</h2>
            <p className="text-sage-600 mb-8 leading-relaxed">Schedule an in-person or online consultation with our certified Siddha medical experts at a time that works for you.</p>
          </div>
          <button className="w-full py-4 bg-mint-600 hover:bg-mint-700 text-white rounded-xl font-medium transition-colors shadow-sm flex justify-center items-center gap-2">
            Book Now
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>

        {/* Chat with Doctor Card */}
        <div className="glass p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-blue-300 group bg-white/40 flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </div>
            <h2 className="text-2xl font-bold text-sage-900 mb-3">Chat with Doctor</h2>
            <p className="text-sage-600 mb-8 leading-relaxed">Have a quick question? Message your assigned Siddha practitioner directly for immediate follow-ups and minor health queries.</p>
          </div>
          <button className="w-full py-4 bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 rounded-xl font-medium transition-colors shadow-sm flex justify-center items-center gap-2">
            Start Chat
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>

        {/* Video Consultation Card */}
        <div className="glass p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-purple-300 group bg-white/40 flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 transition-transform shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </div>
            <h2 className="text-2xl font-bold text-sage-900 mb-3">Video Consultation</h2>
            <p className="text-sage-600 mb-8 leading-relaxed">Join your scheduled live virtual consultation. Discuss your symptoms face-to-face with a practitioner from the comfort of your home.</p>
          </div>
          <button className="w-full py-4 bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 rounded-xl font-medium transition-colors shadow-sm flex justify-center items-center gap-2">
            Join Waiting Room
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>

        {/* Prescription History Card */}
        <div className="glass p-8 rounded-3xl hover:shadow-md transition-all border-2 border-sage-100 hover:border-amber-300 group bg-white/40 flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 mb-6 group-hover:scale-110 transition-transform shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </div>
            <h2 className="text-2xl font-bold text-sage-900 mb-3">Prescription History</h2>
            <p className="text-sage-600 mb-8 leading-relaxed">Access your past medical records, doctor's notes, dietary recommendations, and prescribed Siddha herbal formulations.</p>
          </div>
          <button className="w-full py-4 bg-white border border-amber-200 hover:bg-amber-50 text-amber-700 rounded-xl font-medium transition-colors shadow-sm flex justify-center items-center gap-2">
            View History
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

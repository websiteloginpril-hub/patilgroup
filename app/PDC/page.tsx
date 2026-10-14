'use client';

import React, { useEffect } from 'react';

export default function PDCPage() {
  useEffect(() => {
    document.title = 'Patil Group – PDC Portal';
    // In local dev or fallback where Netlify edge proxy is not active,
    // seamlessly redirect to the live Vercel portal
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      window.location.href = 'https://pdm-portel.vercel.app/';
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#7b1e3a] to-[#1e3a8a] text-white">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 text-center shadow-2xl">
        <div className="inline-flex items-center justify-center bg-white/10 rounded-2xl p-4 mb-4">
          <img src="/pg.png" alt="Patil Group" className="h-14 object-contain" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Patil Group PDC Portal</h1>
        <p className="text-white/80 text-sm mb-6">
          Loading Product Data Management System...
        </p>
        <a
          href="https://pdm-portel.vercel.app/"
          className="inline-block px-6 py-2.5 bg-white text-[#7b1e3a] font-semibold rounded-lg shadow hover:bg-white/90 transition"
        >
          Open Portal Directly
        </a>
      </div>
    </div>
  );
}

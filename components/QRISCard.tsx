
import React from 'react';

export const QRISCard: React.FC = () => {
  return (
    <div className="w-full max-w-md bg-white p-8 rounded-[2rem] shadow-2xl border-4 border-emerald-500 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
      <div className="text-center mb-6">
        <h3 className="text-xl font-extrabold text-slate-800">Scan QRIS</h3>
        <p className="text-sm text-slate-500">Pilih nominal atau scan manual di sini</p>
      </div>
      
      <div className="bg-slate-50 p-4 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center aspect-square mb-6">
        {/* Replace this with your actual QRIS image URL */}
        <img 
          src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=TakjilBersamaKampus" 
          alt="QRIS Placeholder" 
          className="w-full h-full object-contain grayscale hover:grayscale-0 transition-all duration-500"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">✓</div>
          <span className="text-sm font-medium">Bisa pakai OVO, Dana, GoPay</span>
        </div>
        <div className="flex items-center gap-3 text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">✓</div>
          <span className="text-sm font-medium">Auto update progress bar</span>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, Calendar, User, UserCheck } from 'lucide-react';

export default function VisitorPassPrint({ visitor, preview = false }) {
  if (!visitor) return null;

  // Format date/time
  const entryDate = visitor.timestamp ? new Date(visitor.timestamp) : new Date();
  const formattedDate = entryDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = entryDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  // Prepare QR Code JSON content as required by guidelines
  const qrData = JSON.stringify({
    token: visitor.tokenNo,
    visitor: visitor.visitorName,
    host: visitor.hostName,
    time: visitor.timestamp || entryDate.toISOString()
  });

  // Determine photo URL (relative backend upload path, or Google URL, or base64)
  const isBase64 = visitor.photoUrl && visitor.photoUrl.startsWith('data:');
  const photoSrc = isBase64 
    ? visitor.photoUrl 
    : (visitor.photoUrl ? (visitor.photoUrl.startsWith('http') ? visitor.photoUrl : `/api${visitor.photoUrl}`) : '');

  // Card dimensions: 85.6mm x 54mm
  // We use inline styles on the container for the exact millimeter constraints during printing
  return (
    <div 
      className={`${
        preview 
          ? 'print-preview-container border border-slate-300 rounded-xl shadow-lg bg-white overflow-hidden p-3 relative flex flex-col justify-between select-none' 
          : 'print-area border border-slate-400 bg-white overflow-hidden p-3 relative flex flex-col justify-between'
      }`}
      style={{
        width: '85.6mm',
        height: '54mm',
        boxSizing: 'border-box',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      {/* Header: Logo & Org Name */}
      <div className="flex justify-between items-center border-b border-brand-100 pb-1.5 h-[32px]">
        <div className="flex items-center gap-1">
          <div className="bg-brand-600 text-white p-0.5 rounded text-[10px] leading-none font-bold">
            SG
          </div>
          <div>
            <h2 className="text-[10px] font-extrabold tracking-wide text-slate-800 leading-none">SECUREGATE</h2>
            <span className="text-[6px] font-semibold text-slate-400 leading-none">VISITOR PASS</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5 text-brand-600">
          <ShieldCheck size={10} />
          <span className="text-[7px] font-bold uppercase tracking-wider">SECURE ENTRY</span>
        </div>
      </div>

      {/* Main Grid: Photo, Details, QR */}
      <div className="flex flex-1 py-1.5 gap-2.5 overflow-hidden items-center">
        {/* Left: Photo Column */}
        <div className="flex flex-col items-center justify-between h-full w-[54px] shrink-0">
          <div className="w-[50px] h-[50px] rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
            {photoSrc ? (
              <img src={photoSrc} alt="Visitor" className="w-full h-full object-cover" />
            ) : (
              <User size={16} className="text-slate-400" />
            )}
          </div>
          <div className="text-center w-full">
            <span className="text-[6px] font-bold text-slate-400 uppercase tracking-widest leading-none block">TOKEN NO</span>
            <span className="text-xs font-black text-brand-600 leading-none tracking-tight block mt-0.5">{visitor.tokenNo}</span>
          </div>
        </div>

        {/* Center: Details Column */}
        <div className="flex-1 flex flex-col justify-between h-full min-w-0">
          <div className="space-y-0.5">
            <div>
              <span className="text-[5px] font-bold text-slate-400 block uppercase leading-none">VISITOR</span>
              <p className="text-[10px] font-bold text-slate-800 truncate leading-tight uppercase">{visitor.visitorName}</p>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div>
                <span className="text-[5px] font-bold text-slate-400 block uppercase leading-none">HOST</span>
                <p className="text-[8px] font-semibold text-slate-700 truncate leading-tight">{visitor.hostName}</p>
              </div>
              <div>
                <span className="text-[5px] font-bold text-slate-400 block uppercase leading-none">PURPOSE</span>
                <p className="text-[8px] font-semibold text-slate-700 truncate leading-tight">{visitor.purpose}</p>
              </div>
            </div>
          </div>

          {/* Time & Stamp */}
          <div className="flex items-center gap-1.5 border-t border-slate-100 pt-1 text-slate-500">
            <Calendar size={8} className="shrink-0" />
            <span className="text-[6px] font-medium leading-none truncate">
              {formattedDate} | {formattedTime}
            </span>
          </div>
        </div>

        {/* Right: QR Code Column */}
        <div className="flex flex-col items-center justify-center h-full w-[46px] shrink-0 border-l border-slate-100 pl-1.5">
          <div className="bg-white p-0.5 border border-slate-200 rounded shrink-0">
            <QRCodeSVG value={qrData} size={36} level="L" />
          </div>
          <span className="text-[5px] font-bold text-slate-400 mt-1 uppercase tracking-wider block leading-none">SCAN EXIT</span>
        </div>
      </div>

      {/* Footer Status Bar */}
      <div className="flex justify-between items-center bg-brand-50 border-t border-brand-100 px-2 py-0.5 rounded -mx-3 -mb-3 h-[16px]">
        <div className="flex items-center gap-1">
          <div className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></div>
          <span className="text-[6px] font-bold text-brand-800 tracking-wider">STATUS: ACTIVE ENTRY</span>
        </div>
        <span className="text-[5px] font-medium text-slate-400">Powered by SecureGate</span>
      </div>
    </div>
  );
}

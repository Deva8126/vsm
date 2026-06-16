import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Building, 
  Printer, 
  Cloud, 
  ShieldCheck, 
  Save, 
  Check,
  AlertTriangle
} from 'lucide-react';

export default function Settings() {
  const [orgName, setOrgName] = useState('SecureGate Enterprise');
  const [gateCode, setGateCode] = useState('MAIN_GATE_01');
  const [autoPrint, setAutoPrint] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Settings</h2>
        <p className="text-slate-500 text-sm mt-0.5">Configure gate client properties, print behaviors, and cloud parameters.</p>
      </div>

      {saveSuccess && (
        <div className="flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold animate-pulse">
          <Check size={18} />
          Configuration settings updated successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Org Branding */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Building size={20} className="text-brand-600" />
            <h3 className="font-bold text-slate-800 text-base">Corporate Branding</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Organization Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Gate Registry ID
              </label>
              <input
                type="text"
                value={gateCode}
                onChange={(e) => setGateCode(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Print Settings */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Printer size={20} className="text-brand-600" />
            <h3 className="font-bold text-slate-800 text-base">Printer Configurations</h3>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoPrint}
                onChange={(e) => setAutoPrint(e.target.checked)}
                className="w-4.5 h-4.5 text-brand-600 border-slate-300 rounded focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-800 block">Print badge immediately on Check-in</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Automatically trigger print dialog after registering a visitor.</span>
              </div>
            </label>
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
              <Printer className="text-slate-400 shrink-0" size={18} />
              <div className="text-[10px] text-slate-500 leading-relaxed">
                <span className="font-bold text-slate-700 block mb-1">Standard CR-80 Sizing Rules</span>
                Visitor passes are hardcoded to standard dimensions of <strong>85.6mm × 54mm</strong> (landscape). Please ensure your print configuration (thermal roll or sheet print) has margins disabled for accurate scaling.
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Google Integration Sync status */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Cloud size={20} className="text-brand-600" />
            <h3 className="font-bold text-slate-800 text-base">Cloud Connectivity</h3>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 border border-dashed border-slate-200 rounded-xl">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Cloud Sheets Database sync</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Auto-appends telemetry records to active sheets rows.</span>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                Fallback Local Db Active
              </span>
            </div>

            <div className="flex items-center justify-between p-4 border border-dashed border-slate-200 rounded-xl">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Cloud Drive Storage sync</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Saves base64 webcam visitor snapshots to target folders.</span>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                Fallback Local Storage Active
              </span>
            </div>

            <div className="p-4 bg-brand-50 border border-brand-100 rounded-xl flex items-start gap-3">
              <ShieldCheck className="text-brand-600 shrink-0" size={20} />
              <div className="text-xs text-brand-800 leading-relaxed">
                <span className="font-bold block mb-1">Local Development Mode Enabled</span>
                To replace mock JSON arrays with Google APIs, please insert your service account credentials file coordinates and folder identifiers into the backend directory <code>.env</code> file.
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold rounded-xl shadow-lg shadow-brand-600/20 hover:shadow-brand-700/30 transition-all text-xs flex items-center gap-1.5"
        >
          <Save size={16} />
          Save Settings
        </button>
      </form>
    </div>
  );
}

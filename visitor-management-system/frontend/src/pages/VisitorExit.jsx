import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  LogOut, 
  Loader2, 
  Clock, 
  User, 
  CheckCircle,
  AlertCircle,
  UserCheck
} from 'lucide-react';

export default function VisitorExit() {
  const [activeVisitors, setActiveVisitors] = useState([]);
  const [filteredVisitors, setFilteredVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState(null); // { type: 'success'|'error', message: '' }
  const [actionLoadingToken, setActionLoadingToken] = useState(null);

  useEffect(() => {
    fetchActiveVisitors();
  }, []);

  useEffect(() => {
    // Filter currently inside visitors by search query (Name or Token)
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setFilteredVisitors(activeVisitors);
    } else {
      setFilteredVisitors(
        activeVisitors.filter(v => 
          (v.visitorName && v.visitorName.toLowerCase().includes(query)) ||
          (v.tokenNo && v.tokenNo.toLowerCase().includes(query)) ||
          (v.hostName && v.hostName.toLowerCase().includes(query))
        )
      );
    }
  }, [searchQuery, activeVisitors]);

  const fetchActiveVisitors = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/visitors/history');
      const data = response.data || [];
      // Keep only those whose status is 'Inside'
      const insideOnly = data.filter(v => v.status.toLowerCase() === 'inside');
      // Sort newest check-ins first
      insideOnly.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setActiveVisitors(insideOnly);
    } catch (err) {
      console.error('Error fetching inside visitors:', err);
      setCheckoutStatus({
        type: 'error',
        message: 'Failed to fetch active visitor logs from server.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (tokenNo) => {
    setActionLoadingToken(tokenNo);
    setCheckoutStatus(null);
    
    try {
      const response = await axios.post('/api/visitors/checkout', { tokenNo });
      setCheckoutStatus({
        type: 'success',
        message: `Visitor with Token ${tokenNo} checked out successfully!`
      });
      
      // Remove visitor from lists locally
      setActiveVisitors(prev => prev.filter(v => v.tokenNo !== tokenNo));
    } catch (err) {
      console.error('Checkout failed:', err.response?.data || err.message);
      setCheckoutStatus({
        type: 'error',
        message: err.response?.data?.message || `Failed to check out Token ${tokenNo}.`
      });
    } finally {
      setActionLoadingToken(null);
      // Auto clear success alert after 4 seconds
      setTimeout(() => {
        setCheckoutStatus(null);
      }, 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Visitor Checkout</h2>
        <p className="text-slate-500 text-sm mt-0.5">Search active check-ins to record their gate checkout exit timestamp.</p>
      </div>

      {/* Checkout Alert Banners */}
      {checkoutStatus && (
        <div className={`flex items-center gap-3 p-4 border rounded-xl text-sm animate-pulse ${
          checkoutStatus.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {checkoutStatus.type === 'success' ? (
            <CheckCircle className="shrink-0 animate-bounce" size={20} />
          ) : (
            <AlertCircle className="shrink-0" size={20} />
          )}
          <p className="font-semibold">{checkoutStatus.message}</p>
        </div>
      )}

      {/* Fast search checkout tool */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Search Active Visitor
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Type visitor name, token (e.g. T001) or host..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/10"
          />
        </div>
      </div>

      {/* Grid List of Inside visitors */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Currently Logged Inside ({filteredVisitors.length})
        </h3>

        {loading ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-brand-600" size={28} />
            <p className="text-slate-400 text-xs font-semibold">Scanning current occupants...</p>
          </div>
        ) : filteredVisitors.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm text-center">
            <UserCheck className="text-slate-300 mx-auto mb-3" size={40} />
            <p className="text-slate-500 font-bold text-sm">No Active Visitors Logged Inside</p>
            <p className="text-slate-400 text-xs mt-1">
              {searchQuery ? 'Try adjusting your search criteria.' : 'Everyone has checked out of the premises!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredVisitors.map((v) => {
              const isBase64 = v.photoUrl && v.photoUrl.startsWith('data:');
              const photoSrc = isBase64 
                ? v.photoUrl 
                : (v.photoUrl ? (v.photoUrl.startsWith('http') ? v.photoUrl : `/api${v.photoUrl}`) : '');
              
              const isProcessing = actionLoadingToken === v.tokenNo;

              return (
                <div 
                  key={v.tokenNo} 
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Picture */}
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                      {photoSrc ? (
                        <img src={photoSrc} alt={v.visitorName} className="w-full h-full object-cover" />
                      ) : (
                        <User size={20} className="text-slate-400 m-auto mt-2.5" />
                      )}
                    </div>
                    {/* Details */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                          {v.tokenNo}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 truncate uppercase">
                          {v.visitorName}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-1">
                        Meeting: <span className="font-semibold text-slate-700">{v.hostName}</span>
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                        <Clock size={11} />
                        Entered: {v.timestamp ? new Date(v.timestamp).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        }) : '-'}
                      </div>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={() => handleCheckout(v.tokenNo)}
                    disabled={isProcessing}
                    className="ml-4 p-3.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 hover:border-red-200 border border-slate-200/50 rounded-xl transition-all disabled:opacity-50 shrink-0 flex items-center gap-1.5 text-xs font-bold"
                  >
                    {isProcessing ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <>
                        <LogOut size={15} />
                        Exit
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

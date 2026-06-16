import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  Calendar, 
  User, 
  Download, 
  Loader2, 
  AlertCircle,
  Clock,
  Eye,
  X
} from 'lucide-react';

export default function VisitorHistory() {
  const [visitors, setVisitors] = useState([]);
  const [filteredVisitors, setFilteredVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterHost, setFilterHost] = useState('');
  const [hostsList, setHostsList] = useState([]);

  // Detail Photo Modal
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [visitors, searchQuery, filterDate, filterHost]);

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/visitors/history');
      const data = response.data || [];
      // Sort visitors in reverse chronological order (newest first)
      const sorted = [...data].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setVisitors(sorted);

      // Extract unique hosts list
      const uniqueHosts = [...new Set(sorted.map(v => v.hostName).filter(Boolean))];
      setHostsList(uniqueHosts);
    } catch (err) {
      console.error('Error fetching visitor history:', err);
      setError('Could not fetch records. Verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...visitors];

    // Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(v => 
        (v.visitorName && v.visitorName.toLowerCase().includes(query)) ||
        (v.tokenNo && v.tokenNo.toLowerCase().includes(query)) ||
        (v.address && v.address.toLowerCase().includes(query)) ||
        (v.mobile && v.mobile.includes(query))
      );
    }

    // Filter by Date
    if (filterDate) {
      result = result.filter(v => {
        if (!v.timestamp) return false;
        const entryDate = v.timestamp.split('T')[0];
        return entryDate === filterDate;
      });
    }

    // Filter by Host
    if (filterHost) {
      result = result.filter(v => v.hostName === filterHost);
    }

    setFilteredVisitors(result);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setFilterDate('');
    setFilterHost('');
  };

  // CSV/Excel Export Handlers
  const exportToCSV = (fileType = 'csv') => {
    if (filteredVisitors.length === 0) return;

    const headers = [
      'Timestamp',
      'Token No',
      'Visitor Name',
      'Organization / Address',
      'Mobile Number',
      'Purpose of Visit',
      'Host Name',
      'ID Type',
      'ID Number',
      'Photo URL',
      'Status',
      'Exit Time'
    ];

    const rows = filteredVisitors.map(v => [
      v.timestamp ? new Date(v.timestamp).toLocaleString() : '',
      v.tokenNo || '',
      v.visitorName || '',
      `"${v.address ? v.address.replace(/"/g, '""') : ''}"`, // wrap in quotes for CSV safety
      v.mobile || '',
      v.purpose || '',
      v.hostName || '',
      v.idType || '',
      v.idNumber || '',
      v.photoUrl || '',
      v.status || 'Inside',
      v.exitTime ? new Date(v.exitTime).toLocaleString() : ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const extension = fileType === 'excel' ? 'xls' : 'csv';
    link.setAttribute('href', url);
    link.setAttribute('download', `VMS_Log_${new Date().toISOString().split('T')[0]}.${extension}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Visitor Logs</h2>
          <p className="text-slate-500 text-sm mt-0.5">Browse history logs, apply audit filters, and export data spreadsheets.</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => exportToCSV('csv')}
            disabled={filteredVisitors.length === 0}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={() => exportToCSV('excel')}
            disabled={filteredVisitors.length === 0}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-brand-600/20 transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none"
          >
            <Download size={14} />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Search & Filter Records</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Query Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search visitor name, token, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Calendar size={16} />
            </span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Host Filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <User size={16} />
            </span>
            <select
              value={filterHost}
              onChange={(e) => setFilterHost(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="">-- All Hosts --</option>
              {hostsList.map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
        </div>
        
        {(searchQuery || filterDate || filterHost) && (
          <div className="flex justify-end">
            <button
              onClick={resetFilters}
              className="text-[11px] font-bold text-red-500 hover:underline"
            >
              Clear Active Filters
            </button>
          </div>
        )}
      </div>

      {/* Main Logs Table */}
      {loading ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-brand-600" size={28} />
          <p className="text-slate-400 text-xs font-semibold">Loading logs database...</p>
        </div>
      ) : error ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center">
          <AlertCircle className="text-red-500 mb-2" size={32} />
          <p className="text-slate-600 font-bold text-sm">Failed to Load Logs</p>
          <p className="text-slate-400 text-xs mt-1">{error}</p>
          <button
            onClick={fetchHistory}
            className="mt-4 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors"
          >
            Retry
          </button>
        </div>
      ) : filteredVisitors.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm text-center">
          <AlertCircle className="text-slate-300 mx-auto mb-3" size={40} />
          <p className="text-slate-500 font-bold text-sm">No Matching Records Found</p>
          <p className="text-slate-400 text-xs mt-1">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Photo</th>
                  <th className="px-6 py-4">Token No</th>
                  <th className="px-6 py-4">Visitor Name</th>
                  <th className="px-6 py-4">Organization</th>
                  <th className="px-6 py-4">Host Name</th>
                  <th className="px-6 py-4">Entry Time</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Exit Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {filteredVisitors.map((v) => {
                  const isInside = v.status.toLowerCase() === 'inside';
                  const isBase64 = v.photoUrl && v.photoUrl.startsWith('data:');
                  const photoSrc = isBase64 
                    ? v.photoUrl 
                    : (v.photoUrl ? (v.photoUrl.startsWith('http') ? v.photoUrl : `/api${v.photoUrl}`) : '');
                  
                  return (
                    <tr key={v.tokenNo} className="hover:bg-slate-50/50 transition-colors">
                      {/* Photo column with hover click zoom */}
                      <td className="px-6 py-3 shrink-0">
                        <div 
                          className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 relative group cursor-pointer"
                          onClick={() => setActivePhoto(photoSrc)}
                        >
                          {photoSrc ? (
                            <img src={photoSrc} alt="Thumbnail" className="w-full h-full object-cover" />
                          ) : (
                            <User size={16} className="text-slate-400 m-auto mt-2" />
                          )}
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye size={12} className="text-white" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">{v.tokenNo}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{v.visitorName}</td>
                      <td className="px-6 py-4 max-w-[150px] truncate text-slate-500">{v.address}</td>
                      <td className="px-6 py-4 font-medium text-slate-800">{v.hostName}</td>
                      <td className="px-6 py-4 text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock size={12} className="shrink-0" />
                          {v.timestamp ? new Date(v.timestamp).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isInside 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isInside ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                          {v.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {v.exitTime ? (
                          <div className="flex items-center gap-1">
                            <Clock size={12} className="shrink-0" />
                            {new Date(v.exitTime).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        ) : (
                          <span className="text-slate-300 font-medium italic">Still inside</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* Table Footer */}
          <div className="bg-slate-50/75 border-t border-slate-100 px-6 py-3 text-slate-400 text-[10px] font-bold flex justify-between items-center">
            <span>SHOWING {filteredVisitors.length} OF {visitors.length} RECORDS</span>
            <span>SECUREGATE AUDIT PROTOCOL</span>
          </div>
        </div>
      )}

      {/* Expanded Photograph View Modal */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl relative">
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute top-4 right-4 bg-slate-900/50 hover:bg-slate-900 text-white p-1 rounded-full z-10 transition-colors"
            >
              <X size={16} />
            </button>
            <div className="w-full aspect-[4/3] bg-slate-100">
              <img src={activePhoto} alt="Zoomed snapshot" className="w-full h-full object-cover" />
            </div>
            <div className="p-4 text-center">
              <p className="text-xs text-slate-500 font-medium">Visitor Photograph Audit log</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import axios from 'axios';
import { 
  UserCheck, 
  Printer, 
  FileText, 
  MapPin, 
  Phone, 
  User, 
  Building, 
  Tag, 
  Loader2, 
  CheckCircle,
  X,
  AlertCircle
} from 'lucide-react';
import WebcamCapture from '../components/WebcamCapture';
import VisitorPassPrint from '../components/VisitorPassPrint';

export default function VisitorEntry() {
  const [formData, setFormData] = useState({
    visitorName: '',
    address: '',
    mobile: '',
    purpose: '',
    hostName: '',
    idType: 'Aadhaar Card',
    idNumber: ''
  });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [registeredVisitor, setRegisteredVisitor] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const idTypes = [
    'Aadhaar Card',
    'Passport',
    'Driver\'s License',
    'PAN Card',
    'Voter ID',
    'Corporate ID',
    'Student ID',
    'Other'
  ];

  const purposes = [
    'Meeting',
    'Interview',
    'Delivery',
    'Maintenance',
    'Personal Visit',
    'Vendor Inquiry',
    'Audit/Inspection',
    'Other'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.visitorName.trim()) {
      newErrors.visitorName = 'Visitor name is required';
    } else if (formData.visitorName.length < 3) {
      newErrors.visitorName = 'Name must be at least 3 characters';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Organization or Address is required';
    }

    const mobileRegex = /^\d{10}$/;
    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!mobileRegex.test(formData.mobile.trim())) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits';
    }

    if (!formData.purpose) {
      newErrors.purpose = 'Purpose of visit is required';
    }

    if (!formData.hostName.trim()) {
      newErrors.hostName = 'Host name is required';
    }

    if (!formData.idType) {
      newErrors.idType = 'ID card type is required';
    }

    if (!formData.idNumber.trim()) {
      newErrors.idNumber = 'ID number is required';
    }

    if (!photo) {
      newErrors.photo = 'Visitor photograph is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await axios.post('/api/visitors/register', {
        ...formData,
        photo
      });

      setRegisteredVisitor(response.data.visitor);
      setSubmitSuccess(true);
      setShowPrintModal(true);
      
      // Reset form
      setFormData({
        visitorName: '',
        address: '',
        mobile: '',
        purpose: 'Meeting',
        hostName: '',
        idType: 'Aadhaar Card',
        idNumber: ''
      });
      setPhoto(null);
    } catch (err) {
      console.error('Registration failed:', err.response?.data || err.message);
      setErrors({ api: err.response?.data?.message || 'Server connection failed' });
    } finally {
      setLoading(false);
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Visitor Registration</h2>
        <p className="text-slate-500 text-sm mt-0.5">Check in a new visitor and print their identification badge.</p>
      </div>

      {errors.api && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertCircle className="shrink-0" size={18} />
          <p className="font-medium">{errors.api}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left Side: Photo Capture */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Visitor Photograph</h3>
            <WebcamCapture onCapture={setPhoto} savedImage={photo} />
            {errors.photo && (
              <p className="text-xs text-red-500 font-semibold text-center mt-1">{errors.photo}</p>
            )}
          </div>
        </div>

        {/* Right Side: Form Fields */}
        <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Visitor Credentials</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Visitor Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Visitor Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  name="visitorName"
                  value={formData.visitorName}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.visitorName ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                  placeholder="e.g. John Doe"
                />
              </div>
              {errors.visitorName && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.visitorName}</p>}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Mobile Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Phone size={16} />
                </span>
                <input
                  type="text"
                  name="mobile"
                  maxLength={10}
                  value={formData.mobile}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.mobile ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                  placeholder="10-digit mobile number"
                />
              </div>
              {errors.mobile && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.mobile}</p>}
            </div>

            {/* Organization / Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Organization / Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Building size={16} />
                </span>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.address ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                  placeholder="Company name or residence address"
                />
              </div>
              {errors.address && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.address}</p>}
            </div>

            {/* Host Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Host Name (Person to Meet)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <UserCheck size={16} />
                </span>
                <input
                  type="text"
                  name="hostName"
                  value={formData.hostName}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.hostName ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                  placeholder="e.g. Mr. Smith"
                />
              </div>
              {errors.hostName && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.hostName}</p>}
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Purpose of Visit
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Tag size={16} />
                </span>
                <select
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.purpose ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                >
                  <option value="">-- Select Purpose --</option>
                  {purposes.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              {errors.purpose && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.purpose}</p>}
            </div>

            {/* ID Type */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Identification Type
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FileText size={16} />
                </span>
                <select
                  name="idType"
                  value={formData.idType}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {idTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ID Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ID Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FileText size={16} />
                </span>
                <input
                  type="text"
                  name="idNumber"
                  value={formData.idNumber}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2.5 bg-white border ${errors.idNumber ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-brand-500'} rounded-xl text-sm focus:outline-none focus:ring-2`}
                  placeholder="Enter ID number"
                />
              </div>
              {errors.idNumber && <p className="text-xs text-red-500 font-medium mt-1.5">{errors.idNumber}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-brand-600/20 hover:shadow-brand-700/30 transition-all text-sm focus:outline-none disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Uploading credentials...
              </>
            ) : (
              <>
                <UserCheck size={18} />
                Check In Visitor
              </>
            )}
          </button>
        </div>
      </form>

      {/* Screen Pass Preview Modal */}
      {showPrintModal && registeredVisitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl p-6 relative flex flex-col items-center">
            {/* Close Button */}
            <button
              onClick={() => setShowPrintModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>

            <CheckCircle className="text-green-500 mb-2" size={40} />
            <h3 className="text-lg font-black text-slate-800 text-center">Visitor Registered!</h3>
            <p className="text-slate-500 text-xs text-center mb-6">
              Token {registeredVisitor.tokenNo} created. Ready to generate print badge.
            </p>

            {/* Virtual Screen Preview card */}
            <div className="border border-slate-200 p-2 rounded-xl bg-slate-50 flex items-center justify-center mb-6">
              <VisitorPassPrint visitor={registeredVisitor} preview={true} />
            </div>

            {/* Modal Actions */}
            <div className="flex w-full gap-3">
              <button
                onClick={triggerPrint}
                className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-600/25 transition-all text-xs flex items-center justify-center gap-1.5"
              >
                <Printer size={16} />
                Print Pass Card
              </button>
              <button
                onClick={() => setShowPrintModal(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors text-xs"
              >
                Done / Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invisible component rendered for printing exclusively */}
      {registeredVisitor && (
        <div className="hidden print:block">
          <VisitorPassPrint visitor={registeredVisitor} preview={false} />
        </div>
      )}
    </div>
  );
}

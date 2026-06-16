import React, { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, Upload, AlertCircle, CheckCircle } from 'lucide-react';

export default function WebcamCapture({ onCapture, savedImage }) {
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(savedImage || null);
  const [cameraActive, setCameraActive] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [uploadMode, setUploadMode] = useState(false);

  useEffect(() => {
    if (savedImage) {
      setImgSrc(savedImage);
    }
  }, [savedImage]);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot({ width: 640, height: 480 });
      setImgSrc(imageSrc);
      onCapture(imageSrc);
      setCameraActive(false);
    }
  }, [webcamRef, onCapture]);

  const handleRetake = () => {
    setImgSrc(null);
    onCapture(null);
    if (!uploadMode) {
      setCameraActive(true);
    }
  };

  const handleUserMediaError = (err) => {
    console.warn('Webcam not accessible:', err);
    setHasError(true);
    setCameraActive(false);
    setUploadMode(true); // Auto fallback to file upload
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImgSrc(reader.result);
        onCapture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full flex flex-col items-center border border-slate-200 rounded-2xl bg-slate-50/50 p-4">
      {imgSrc ? (
        /* Captured Photo State */
        <div className="relative w-full max-w-[320px] aspect-[4/3] rounded-xl overflow-hidden border-2 border-brand-500 shadow-md">
          <img src={imgSrc} alt="Visitor Snapshot" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={handleRetake}
              className="flex items-center gap-2 px-4 py-2 bg-white text-slate-800 rounded-lg font-semibold shadow text-sm hover:bg-slate-100 transition-colors"
            >
              <RefreshCw size={16} />
              Retake Photo
            </button>
          </div>
          <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full shadow-lg">
            <CheckCircle size={18} />
          </div>
        </div>
      ) : cameraActive ? (
        /* Live Webcam State */
        <div className="relative w-full max-w-[320px] aspect-[4/3] rounded-xl overflow-hidden border border-slate-300 bg-black shadow-inner">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            onUserMediaError={handleUserMediaError}
            videoConstraints={{
              width: 640,
              height: 480,
              facingMode: 'user'
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center">
            <button
              type="button"
              onClick={capture}
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl font-bold shadow-lg shadow-brand-900/40 hover:bg-brand-700 active:scale-95 transition-all text-sm"
            >
              <Camera size={16} />
              Capture Photo
            </button>
          </div>
        </div>
      ) : uploadMode ? (
        /* Manual File Upload Fallback State */
        <div className="w-full max-w-[320px] aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-white p-6 text-center">
          <Upload size={36} className="text-slate-400 mb-3" />
          <p className="text-sm font-semibold text-slate-700 mb-1">Webcam Unavailable</p>
          <p className="text-xs text-slate-400 mb-4">Upload a visitor photo manually (.jpg / .png)</p>
          <label className="cursor-pointer px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold transition-colors">
            Browse Photo
            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      ) : (
        /* Camera Off/Inactive State */
        <div className="w-full max-w-[320px] aspect-[4/3] flex flex-col items-center justify-center border border-slate-200 rounded-xl bg-slate-100 p-6 text-center">
          <Camera size={36} className="text-slate-400 mb-3" />
          <p className="text-sm font-medium text-slate-500 mb-4">Visitor snapshot camera is offline</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCameraActive(true)}
              className="px-4 py-2 bg-brand-600 text-white font-bold rounded-lg text-xs shadow hover:bg-brand-700 transition-colors"
            >
              Start Camera
            </button>
            <button
              type="button"
              onClick={() => setUploadMode(true)}
              className="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs hover:bg-slate-300 transition-colors"
            >
              Upload Manually
            </button>
          </div>
        </div>
      )}

      {/* Mode Switches & Warnings */}
      <div className="flex justify-between items-center w-full max-w-[320px] mt-3">
        {hasError && (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600">
            <AlertCircle size={12} /> Webcam blocked or missing.
          </span>
        )}
        {!imgSrc && (cameraActive || uploadMode) && (
          <button
            type="button"
            onClick={() => {
              setCameraActive(!cameraActive);
              setUploadMode(!uploadMode);
            }}
            className="text-[11px] text-brand-600 font-bold hover:underline ml-auto"
          >
            {uploadMode ? 'Try Camera' : 'Switch to File Upload'}
          </button>
        )}
      </div>
    </div>
  );
}

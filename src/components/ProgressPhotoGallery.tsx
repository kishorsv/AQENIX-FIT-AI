import React, { useState, useEffect, useRef } from "react";
import { Camera, Trash2, Maximize2, Sparkles, Upload, Video, VideoOff, CheckCircle } from "lucide-react";

interface ProgressPhoto {
  id: string;
  url: string;
  date: string;
  weight: number;
  label: string;
  notes: string;
}

interface ProgressPhotoGalleryProps {
  currentWeight: number;
}

export default function ProgressPhotoGallery({ currentWeight }: ProgressPhotoGalleryProps) {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);
  const [customNotes, setCustomNotes] = useState("");
  const [customLabel, setCustomLabel] = useState("Front Pose");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize and load from local storage
  useEffect(() => {
    const saved = localStorage.getItem("ayqenix_progress_photos");
    if (saved) {
      try {
        setPhotos(JSON.parse(saved));
      } catch (e) {
        initializeMockPhotos();
      }
    } else {
      initializeMockPhotos();
    }
  }, []);

  const initializeMockPhotos = () => {
    // Elegant placeholder images for initial presentation
    const mockPhotos: ProgressPhoto[] = [
      {
        id: "mock_1",
        url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop",
        date: "2026-06-12",
        weight: 78.5,
        label: "Baseline (Day 1)",
        notes: "Started high-intensity push-pull routine. Need to improve core activation."
      },
      {
        id: "mock_2",
        url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=600&auto=format&fit=crop",
        date: "2026-06-28",
        weight: 76.8,
        label: "Week 2 Checkpoint",
        notes: "Slight definition emerging in shoulder girdle. Calories tracked strictly."
      }
    ];
    setPhotos(mockPhotos);
    localStorage.setItem("ayqenix_progress_photos", JSON.stringify(mockPhotos));
  };

  const saveToLocalStorage = (updatedPhotos: ProgressPhoto[]) => {
    setPhotos(updatedPhotos);
    try {
      localStorage.setItem("ayqenix_progress_photos", JSON.stringify(updatedPhotos));
    } catch (e) {
      console.warn("Storage quota exceeded. Saving in memory only.", e);
    }
  };

  // Turn camera on/off
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setCameraError("Camera access rejected or unavailable. You can still upload files directly below.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Capture Snapshot from Camera Feed
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Mirror horizontal frame for intuitive selfie mode
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform

      // Get Data URL
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      
      const newPhoto: ProgressPhoto = {
        id: "photo_" + Date.now(),
        url: dataUrl,
        date: new Date().toISOString().split("T")[0],
        weight: currentWeight,
        label: customLabel || "Progress Photo",
        notes: customNotes || "Active session pose logged successfully."
      };

      const updated = [newPhoto, ...photos];
      saveToLocalStorage(updated);
      setCustomNotes("");
      stopCamera();
    }
  };

  // Direct File Upload Fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const newPhoto: ProgressPhoto = {
          id: "photo_" + Date.now(),
          url: event.target.result as string,
          date: new Date().toISOString().split("T")[0],
          weight: currentWeight,
          label: customLabel || "Imported Pose",
          notes: customNotes || "Uploaded fitness progress image."
        };

        const updated = [newPhoto, ...photos];
        saveToLocalStorage(updated);
        setCustomNotes("");
      }
    };
    reader.readAsDataURL(file);
  };

  const deletePhoto = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = photos.filter((p) => p.id !== id);
    saveToLocalStorage(filtered);
    if (selectedPhoto?.id === id) {
      setSelectedPhoto(null);
    }
  };

  return (
    <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-6 rounded-[20px] shadow-sm space-y-6">
      
      {/* Header */}
      <div className="border-b border-slate-700/50 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            Physical Progress Tracker
          </h3>
          <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1">
            Capture, compare, and monitor body composition visually
          </p>
        </div>
        
        {!isCameraActive ? (
          <button
            onClick={startCamera}
            className="flex items-center justify-center gap-2 bg-primary text-white font-display font-bold px-4 py-2 rounded-[12px] text-[10px] uppercase tracking-wider hover:bg-blue-700 transition-all cursor-pointer self-start sm:self-auto shadow-md"
          >
            <Video className="w-4 h-4" />
            Launch Capture Camera
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="flex items-center justify-center gap-2 bg-error/10 border-2 border-error/30 text-error font-display font-bold px-4 py-2 rounded-[12px] text-[10px] uppercase tracking-wider hover:bg-error/20 transition-all cursor-pointer self-start sm:self-auto"
          >
            <VideoOff className="w-4 h-4" />
            Disable Camera
          </button>
        )}
      </div>

      {/* Camera Live Stream Card */}
      {isCameraActive && (
        <div className="bg-[#0F172A] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] animate-[fadeIn_0.2s_ease-out] grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Live Viewport */}
          <div className="md:col-span-2 relative aspect-[4/3] bg-black border-[1.5px] border-slate-700/50 rounded-[20px] flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transform -scale-x-100"
            />
            
            {/* Visual alignment guides overlay */}
            <div className="absolute inset-0 border border-primary/20 pointer-events-none flex items-center justify-center rounded-[20px]">
              {/* Silhouette guide circle */}
              <div className="w-[60%] h-[80%] rounded-full border-2 border-dashed border-primary/20 flex items-center justify-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-primary/30">Center Body Alignment</span>
              </div>
              
              {/* Grid guide */}
              <div className="absolute inset-y-0 left-1/3 w-[1px] border-r border-primary/5"></div>
              <div className="absolute inset-y-0 right-1/3 w-[1px] border-l border-primary/5"></div>
              <div className="absolute inset-x-0 top-1/3 h-[1px] border-b border-primary/5"></div>
              <div className="absolute inset-x-0 bottom-1/3 h-[1px] border-t border-primary/5"></div>
            </div>

            {/* Sub-bar overlay */}
            <div className="absolute bottom-3 left-3 bg-[#1E293B]/90 border border-slate-700/60 px-2 py-1 text-[8px] font-mono tracking-wider text-primary rounded-[6px] uppercase">
              Webcam Lens Status: ACTIVE • {currentWeight} KG
            </div>
          </div>

          {/* Form Settings & Snapshot Action */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-display text-white/40 uppercase font-bold tracking-wider block border-b border-slate-700/60 pb-1.5">
                Snapshot Meta-Data
              </span>
              
              {/* Label select */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-display text-[#CBD5E1] uppercase tracking-widest block font-bold">Pose Label</label>
                <select
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2 text-xs text-white focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="Front Flex Pose">Front Flex Pose</option>
                  <option value="Back Lat Spread">Back Lat Spread</option>
                  <option value="Side Profile Pose">Side Profile Pose</option>
                  <option value="Relaxed Standing">Relaxed Standing</option>
                  <option value="Relaxed Side">Relaxed Side</option>
                </select>
              </div>

              {/* Snapshot Notes */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-display text-[#CBD5E1] uppercase tracking-widest block font-bold">Notes / Observations</label>
                <textarea
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., definition improving, weight holding steady..."
                  rows={3}
                  className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-primary resize-none font-sans"
                />
              </div>

              <div className="bg-[#1E293B]/40 p-3 rounded-[12px] border border-slate-700/40 text-[9px] font-mono text-text-muted uppercase tracking-wide leading-relaxed">
                Snapshot logs the current timestamp and weight ({currentWeight} kg) automatically to track accurate trends.
              </div>
            </div>

            <button
              onClick={captureSnapshot}
              className="w-full bg-primary hover:bg-blue-700 text-white font-display font-bold py-3 rounded-[12px] text-[11px] uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Capture and Log Pose
            </button>
          </div>
        </div>
      )}

      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Photo Gallery Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700/40 pb-2">
          <span className="text-[10px] font-display text-[#CBD5E1] uppercase font-bold tracking-widest">
            LOGGED PROGRESS PHOTOS ({photos.length})
          </span>
          
          {/* File Upload Fallback option */}
          <label className="flex items-center gap-1.5 text-[9px] font-display text-primary hover:text-blue-400 cursor-pointer uppercase tracking-wider transition-all">
            <Upload className="w-3.5 h-3.5" />
            Upload Photo File
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {photos.length === 0 ? (
          <div className="text-center py-10 bg-[#0F172A] rounded-[20px] border-2 border-dashed border-slate-700/40 font-mono text-xs text-text-muted uppercase tracking-widest">
            No progress photos logged yet. Start capturing to populate your gallery.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="group relative aspect-[3/4] bg-[#0F172A] border-[1.5px] border-slate-700/50 rounded-[20px] overflow-hidden transition-all duration-300 cursor-pointer shadow-md hover-lift"
              >
                {/* Photo image */}
                <img
                  src={photo.url}
                  alt={photo.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Overlay details */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                  <span className="text-[8px] font-mono text-primary font-bold uppercase tracking-widest">
                    {photo.date}
                  </span>
                  <h4 className="text-xs font-display font-bold text-white uppercase tracking-wide truncate mt-0.5">
                    {photo.label}
                  </h4>
                  <div className="flex justify-between items-center mt-1.5 border-t border-slate-700/40 pt-1.5">
                    <span className="text-[9px] font-mono text-[#CBD5E1]">{photo.weight} KG</span>
                    <button
                      onClick={(e) => deletePhoto(photo.id, e)}
                      className="text-text-muted hover:text-error p-1 rounded-full hover:bg-error/10 transition-all cursor-pointer"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Top Quick Expand Icon */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-slate-700/60 p-1.5 text-white/60 hover:text-white rounded-full">
                  <Maximize2 className="w-3 h-3" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enlarge Photo Modal Overlay */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 max-w-4xl w-full rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-[fadeIn_0.15s_ease-out]">
            
            {/* Left Photo display */}
            <div className="md:w-3/5 bg-black relative aspect-[3/4] md:aspect-auto md:h-[500px] flex items-center justify-center">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Right details */}
            <div className="p-6 md:w-2/5 flex flex-col justify-between space-y-6 text-sm font-sans bg-[#0F172A]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
                  <div>
                    <span className="text-[9px] text-primary uppercase tracking-widest font-mono font-bold">Logged Snapshot</span>
                    <h4 className="text-lg font-display font-black text-white uppercase tracking-wide mt-0.5">
                      {selectedPhoto.label}
                    </h4>
                  </div>
                  <span className="text-[10px] text-[#CBD5E1] bg-[#1E293B] border border-slate-700/50 rounded-[8px] px-2.5 py-1 font-mono">
                    {selectedPhoto.date}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center text-[10px] font-mono">
                  <div className="bg-[#1E293B] p-2.5 rounded-[12px] border border-slate-700/40">
                    <span className="text-[8px] text-text-muted block uppercase">Weight Reading</span>
                    <span className="text-white block font-bold mt-1 text-sm">{selectedPhoto.weight} kg</span>
                  </div>
                  <div className="bg-[#1E293B] p-2.5 rounded-[12px] border border-slate-700/40">
                    <span className="text-[8px] text-text-muted block uppercase">Log Method</span>
                    <span className="text-primary block font-bold mt-1">Webcam Hub</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] text-text-muted uppercase tracking-widest font-mono font-bold">Active Observations</span>
                  <p className="text-white/85 font-sans text-xs leading-relaxed bg-[#1E293B] p-3 rounded-[12px] border border-slate-700/40 h-32 overflow-y-auto">
                    {selectedPhoto.notes || "No observations logged."}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    deletePhoto(selectedPhoto.id, e);
                  }}
                  className="flex-1 border-2 border-error/30 hover:bg-error/10 text-error py-2.5 rounded-[12px] text-[10px] uppercase tracking-wider font-display font-bold transition-all cursor-pointer"
                >
                  Delete Entry
                </button>
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="flex-1 bg-white hover:bg-slate-200 text-[#0F172A] py-2.5 rounded-[12px] text-[10px] uppercase tracking-widest font-display font-bold transition-all cursor-pointer"
                >
                  Close View
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Camera, Trash2, Maximize2, Sparkles, Upload, Video, VideoOff, CheckCircle, RefreshCw, Loader2, Play, Image, Download } from "lucide-react";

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
  // Navigation
  const [activeSubTab, setActiveSubTab] = useState<"gallery" | "image-gen" | "video-gen">("gallery");

  // Core Gallery States
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);
  const [customNotes, setCustomNotes] = useState("");
  const [customLabel, setCustomLabel] = useState("Front Flex Pose");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Studio Image Gen States
  const [imagePrompt, setImagePrompt] = useState("A muscular athlete posing in a high-tech fitness studio, cinematic lighting, 8k resolution, photorealistic, target physique mockup");
  const [imageModel, setImageModel] = useState("gemini-3-pro-image-preview");
  const [imageSize, setImageSize] = useState("2K");
  const [imageRatio, setImageRatio] = useState("3:4");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageGenError, setImageGenError] = useState<string | null>(null);

  // Veo Video Gen States
  const [selectedImageToAnimate, setSelectedImageToAnimate] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState("The athlete slowly flexes biceps, camera rotating around them, dramatic high-contrast lighting, 4k ultra-high definition, slow motion");
  const [videoRatio, setVideoRatio] = useState("9:16");
  const [videoStatus, setVideoStatus] = useState<"idle" | "generating" | "polling" | "ready" | "error">("idle");
  const [videoProgress, setVideoProgress] = useState("");
  const [operationName, setOperationName] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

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
      
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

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

  // STUDIO IMAGE GENERATOR API CALL
  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    setImageGenError(null);
    setGeneratedImageUrl(null);

    try {
      const response = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt,
          model: imageModel,
          aspectRatio: imageRatio,
          imageSize: imageSize
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image from AI.");
      }

      setGeneratedImageUrl(data.imageUrl);
    } catch (err: any) {
      console.error(err);
      setImageGenError(err.message || "An unexpected error occurred during image generation.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Add Generated Image directly to our physical logs
  const handleAddGeneratedToLogs = () => {
    if (!generatedImageUrl) return;

    const newPhoto: ProgressPhoto = {
      id: "ai_" + Date.now(),
      url: generatedImageUrl,
      date: new Date().toISOString().split("T")[0],
      weight: currentWeight,
      label: "AI Target Physique (" + imageSize + ")",
      notes: `AI Generated simulation of fitness goals. Model: ${imageModel}. Prompt: "${imagePrompt}"`
    };

    const updated = [newPhoto, ...photos];
    saveToLocalStorage(updated);
    setActiveSubTab("gallery");
  };

  // VEO IMAGE TO VIDEO GENERATOR (3-step Pattern)
  const handleGenerateVideo = async () => {
    if (!selectedImageToAnimate) {
      alert("Please select a progress photo or AI image from your gallery below to animate!");
      return;
    }

    setVideoStatus("generating");
    setVideoProgress("Initializing video generation operation on Google servers...");
    setGeneratedVideoUrl(null);

    try {
      // Step 1: Start operation
      const response = await fetch("/api/gemini/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: videoPrompt,
          imageBytes: selectedImageToAnimate,
          aspectRatio: videoRatio,
          resolution: "720p"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to start Veo operation.");
      }

      const opName = data.operationName;
      setOperationName(opName);
      setVideoStatus("polling");
      setVideoProgress("Veo operation queued. Polling video generation progress...");

      // Step 2: Poll status
      pollVideoStatus(opName);
    } catch (err: any) {
      console.error(err);
      setVideoStatus("error");
      setVideoProgress(`Generation failed: ${err.message}`);
    }
  };

  const pollVideoStatus = async (opName: string) => {
    let secondsElapsed = 0;
    const intervalId = setInterval(async () => {
      try {
        secondsElapsed += 5;
        setVideoProgress(`Veo video is compiling... Elapsed time: ${secondsElapsed} seconds. Checking status...`);

        const res = await fetch("/api/gemini/video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName: opName })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed checking operation status.");
        }

        if (data.done) {
          clearInterval(intervalId);
          if (data.error) {
            setVideoStatus("error");
            setVideoProgress(`Veo compiling failed: ${data.error.message || "Unknown compile error"}`);
          } else {
            // Step 3: Download video stream
            setVideoProgress("Veo compilation complete! Accessing private Google Cloud storage URI to download video...");
            downloadAndStreamVideo(opName);
          }
        }
      } catch (err: any) {
        clearInterval(intervalId);
        setVideoStatus("error");
        setVideoProgress(`Polling failure: ${err.message}`);
      }
    }, 5000);
  };

  const downloadAndStreamVideo = async (opName: string) => {
    try {
      const res = await fetch("/api/gemini/video-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationName: opName })
      });

      if (!res.ok) {
        throw new Error("Unable to download completed video stream.");
      }

      const blob = await res.blob();
      const localUrl = URL.createObjectURL(blob);
      setGeneratedVideoUrl(localUrl);
      setVideoStatus("ready");
      setVideoProgress("Veo Cinematic Video Generated Successfully!");
    } catch (err: any) {
      console.error(err);
      setVideoStatus("error");
      setVideoProgress(`Download failure: ${err.message}`);
    }
  };

  return (
    <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-6 rounded-[24px] shadow-sm space-y-6">
      
      {/* Header Info */}
      <div className="border-b border-slate-700/40 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-display font-black text-white flex items-center gap-2 uppercase tracking-tight">
            <Camera className="w-5 h-5 text-primary" />
            Media & Progress Control Studio
          </h3>
          <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1.5">
            Capture logs, simulate target physique, and render cinematic videos with Google Veo
          </p>
        </div>

        {/* Navigation Subtabs */}
        <div className="flex bg-[#0F172A]/80 border border-slate-700/50 p-1 rounded-[12px] self-start md:self-auto">
          <button
            onClick={() => setActiveSubTab("gallery")}
            className={`px-3 py-1.5 rounded-[8px] text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === "gallery"
                ? "bg-primary text-white"
                : "text-text-secondary hover:text-white"
            }`}
          >
            📁 Gallery logs
          </button>
          <button
            onClick={() => setActiveSubTab("image-gen")}
            className={`px-3 py-1.5 rounded-[8px] text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === "image-gen"
                ? "bg-primary text-white"
                : "text-text-secondary hover:text-white"
            }`}
          >
            ✨ Studio Image Gen
          </button>
          <button
            onClick={() => setActiveSubTab("video-gen")}
            className={`px-3 py-1.5 rounded-[8px] text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === "video-gen"
                ? "bg-primary text-white"
                : "text-text-secondary hover:text-white"
            }`}
          >
            🎬 Veo video animator
          </button>
        </div>
      </div>

      {/* TAB 1: LOGGED GALLERY & WEBCAM */}
      {activeSubTab === "gallery" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#94A3B8]">
              Telemetry snap-point capture
            </span>

            {!isCameraActive ? (
              <button
                onClick={startCamera}
                className="flex items-center justify-center gap-2 bg-primary text-white font-display font-bold px-4 py-2 rounded-[12px] text-[10px] uppercase tracking-wider hover:bg-blue-700 transition-all cursor-pointer shadow-md"
              >
                <Video className="w-4 h-4" />
                Launch webcam lens
              </button>
            ) : (
              <button
                onClick={stopCamera}
                className="flex items-center justify-center gap-2 bg-red-950/20 border border-red-900/40 text-red-400 font-display font-bold px-4 py-2 rounded-[12px] text-[10px] uppercase tracking-wider hover:bg-red-950/40 transition-all cursor-pointer"
              >
                <VideoOff className="w-4 h-4" />
                Kill webcam stream
              </button>
            )}
          </div>

          {/* Camera Viewport */}
          {isCameraActive && (
            <div className="bg-[#0F172A] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
              <div className="md:col-span-2 relative aspect-[4/3] bg-black border-[1.5px] border-slate-700/50 rounded-[20px] flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
                <div className="absolute inset-0 border border-primary/20 pointer-events-none flex items-center justify-center rounded-[20px]">
                  <div className="w-[60%] h-[80%] rounded-full border-2 border-dashed border-primary/20 flex items-center justify-center">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-primary/30">ALIGN BODY BIOMETRICS</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="text-[10px] font-mono text-white/40 uppercase font-black tracking-wider block border-b border-slate-700/60 pb-1.5">
                    Frame Meta parameters
                  </span>
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Pose orientation</label>
                    <select
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2 text-xs text-white focus:outline-none"
                    >
                      <option value="Front Flex Pose">Front Flex Pose</option>
                      <option value="Back Lat Spread">Back Lat Spread</option>
                      <option value="Side Profile Pose">Side Profile Pose</option>
                      <option value="Relaxed Standing">Relaxed Standing</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Observer notes</label>
                    <textarea
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      placeholder="e.g. definition emerging, tracking weight, core activation..."
                      rows={3}
                      className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white placeholder-white/20 focus:outline-none resize-none font-sans"
                    />
                  </div>
                </div>

                <button
                  onClick={captureSnapshot}
                  className="w-full bg-primary hover:bg-blue-700 text-white font-display font-bold py-3 rounded-[12px] text-[11px] uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Save snap to logs
                </button>
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          {/* Photo Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700/40 pb-2">
              <span className="text-[10px] font-mono text-[#CBD5E1] uppercase font-bold tracking-widest">
                Logged photos ({photos.length})
              </span>
              
              <label className="flex items-center gap-1.5 text-[9px] font-mono text-primary hover:text-blue-400 cursor-pointer uppercase tracking-wider transition-all">
                <Upload className="w-3.5 h-3.5" />
                Upload photo from local disk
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
                No physical logs recorded yet. Start taking logs or uploading assets.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() => setSelectedPhoto(photo)}
                    className="group relative aspect-[3/4] bg-[#0F172A] border-[1.5px] border-slate-700/50 rounded-[20px] overflow-hidden transition-all duration-300 cursor-pointer shadow-md hover-lift"
                  >
                    <img
                      src={photo.url}
                      alt={photo.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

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
                          className="text-text-muted hover:text-red-400 p-1 rounded-full hover:bg-red-500/10 transition-all cursor-pointer"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-slate-700/60 p-1.5 text-white/60 hover:text-white rounded-full">
                      <Maximize2 className="w-3 h-3" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDIO AI IMAGE GENERATOR */}
      {activeSubTab === "image-gen" && (
        <div className="space-y-6 bg-[#0F172A]/40 p-5 rounded-[20px] border border-slate-700/30">
          <div className="flex items-center gap-2 border-b border-slate-700/40 pb-3">
            <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            <div>
              <h4 className="text-sm font-display font-black text-white uppercase">Studio AI Image Generator</h4>
              <p className="text-[9px] font-mono text-text-secondary uppercase tracking-widest mt-0.5">
                Model: gemini-3-pro-image & gemini-3.1-flash-image
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Image generation model</label>
                <select
                  value={imageModel}
                  onChange={(e) => setImageModel(e.target.value)}
                  className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="gemini-3-pro-image-preview">gemini-3-pro-image (Studio Quality)</option>
                  <option value="gemini-3.1-flash-image-preview">gemini-3.1-flash-image (High Speed)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Image Resolution</label>
                  <select
                    value={imageSize}
                    onChange={(e) => setImageSize(e.target.value)}
                    className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="1K">1K HD (1024px)</option>
                    <option value="2K">2K Super HD</option>
                    <option value="4K">4K Ultra HD</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Aspect Ratio</label>
                  <select
                    value={imageRatio}
                    onChange={(e) => setImageRatio(e.target.value)}
                    className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="1:1">1:1 Square</option>
                    <option value="3:4">3:4 Portrait</option>
                    <option value="2:3">2:3 Slim Portrait</option>
                    <option value="9:16">9:16 Cinematic Portrait</option>
                    <option value="4:3">4:3 Landscape</option>
                    <option value="3:2">3:2 Wide Landscape</option>
                    <option value="16:9">16:9 Cinema Wide</option>
                    <option value="21:9">21:9 UltraWide</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Prompt Description</label>
                <textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  rows={4}
                  className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white placeholder-white/20 focus:outline-none resize-none font-sans"
                />
              </div>

              <button
                onClick={handleGenerateImage}
                disabled={isGeneratingImage || !imagePrompt}
                className={`w-full py-3.5 rounded-[12px] font-display font-black text-[11px] uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isGeneratingImage 
                    ? "bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed" 
                    : "bg-primary text-white hover:opacity-90 border border-primary/20"
                }`}
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    Generating in Studio ({imageSize})...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate HD Physique Mockup
                  </>
                )}
              </button>
            </div>

            {/* Right Result Preview */}
            <div className="lg:col-span-7 bg-[#050B14] rounded-[20px] border border-slate-800 p-5 flex flex-col items-center justify-center min-h-[350px] relative overflow-hidden">
              {isGeneratingImage ? (
                <div className="text-center space-y-3 z-10">
                  <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
                    <div className="absolute w-full h-full rounded-full border-[3px] border-primary/20 border-t-primary animate-spin"></div>
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                  </div>
                  <span className="text-[10px] font-mono text-primary uppercase tracking-widest block animate-pulse font-bold">
                    Rendering pixels on Studio GPUs...
                  </span>
                </div>
              ) : imageGenError ? (
                <div className="text-center p-4 max-w-sm">
                  <div className="text-red-400 font-bold font-mono text-xs uppercase">Generation Failed</div>
                  <p className="text-[11px] text-red-300/80 leading-relaxed mt-2">{imageGenError}</p>
                </div>
              ) : generatedImageUrl ? (
                <div className="w-full flex flex-col items-center space-y-4">
                  <div className="relative border border-slate-700/60 rounded-[16px] overflow-hidden max-h-[380px] bg-black shadow-md">
                    <img
                      src={generatedImageUrl}
                      alt="AI Generated Mockup"
                      referrerPolicy="no-referrer"
                      className="max-h-[380px] object-contain w-auto"
                    />
                  </div>

                  <div className="flex gap-3 w-full">
                    <button
                      onClick={handleAddGeneratedToLogs}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-500/20 text-white font-display font-black py-3 rounded-[12px] text-[10px] uppercase tracking-widest hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Add to Progress Logs
                    </button>
                    <a
                      href={generatedImageUrl}
                      download="ayqenix_ai_physique.png"
                      className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white font-display font-bold px-4 py-3 rounded-[12px] text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center text-text-muted space-y-2 max-w-xs font-mono uppercase text-[10px]">
                  <Image className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  No image generated yet. Write your prompt, specify resolution and aspect ratio, and click generate above.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VEO VIDEO ANIMATOR */}
      {activeSubTab === "video-gen" && (
        <div className="space-y-6 bg-[#0F172A]/40 p-5 rounded-[20px] border border-slate-700/30">
          <div className="flex items-center gap-2 border-b border-slate-700/40 pb-3">
            <Video className="w-5 h-5 text-primary animate-pulse" />
            <div>
              <h4 className="text-sm font-display font-black text-white uppercase">Veo Image to Video Generator</h4>
              <p className="text-[9px] font-mono text-text-secondary uppercase tracking-widest mt-0.5">
                Model: veo-3.1-fast-generate-preview
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left controls */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Step 1: Select progress photo */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">
                  Step 1: Select image to animate from your logs ({photos.length})
                </label>
                
                {photos.length === 0 ? (
                  <div className="text-center p-4 bg-[#1E293B] border border-dashed border-slate-700 rounded-[12px] font-mono text-[10px] text-text-muted">
                    Please log or upload a photo in Tab 1 first!
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 max-h-[140px] overflow-y-auto p-1.5 bg-[#1E293B] border border-slate-700 rounded-[12px] scrollbar-thin">
                    {photos.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setSelectedImageToAnimate(p.url)}
                        className={`aspect-square rounded-[8px] overflow-hidden border-2 cursor-pointer transition-all ${
                          selectedImageToAnimate === p.url
                            ? "border-primary scale-95"
                            : "border-transparent opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 2: Animation parameter details */}
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Video Aspect Ratio</label>
                  <select
                    value={videoRatio}
                    onChange={(e) => setVideoRatio(e.target.value)}
                    className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="9:16">9:16 Portrait Video (Reels/Shorts format)</option>
                    <option value="16:9">16:9 Landscape Video (Landscape cinema)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-mono text-[#CBD5E1] uppercase tracking-widest block font-bold">Animation prompt instructions</label>
                <textarea
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  placeholder="Describe the action movement, focus, camera motion..."
                  rows={3}
                  className="w-full bg-[#1E293B] border-[1.5px] border-slate-700 rounded-[12px] p-2.5 text-xs text-white placeholder-white/20 focus:outline-none resize-none font-sans"
                />
              </div>

              <button
                onClick={handleGenerateVideo}
                disabled={videoStatus === "generating" || videoStatus === "polling" || !selectedImageToAnimate || !videoPrompt}
                className={`w-full py-3.5 rounded-[12px] font-display font-black text-[11px] uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  videoStatus === "generating" || videoStatus === "polling"
                    ? "bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed"
                    : "bg-primary text-white hover:opacity-90 border border-primary/20"
                }`}
              >
                {videoStatus === "generating" || videoStatus === "polling" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    Veo is generating video...
                  </>
                ) : (
                  <>
                    <Video className="w-4 h-4" />
                    Animate Image with Google Veo
                  </>
                )}
              </button>
            </div>

            {/* Right Result Preview */}
            <div className="lg:col-span-7 bg-[#050B14] rounded-[20px] border border-slate-800 p-5 flex flex-col items-center justify-center min-h-[350px] relative overflow-hidden">
              {videoStatus === "generating" || videoStatus === "polling" ? (
                <div className="text-center space-y-4 max-w-sm z-10">
                  <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
                    <div className="absolute w-full h-full rounded-full border-[3px] border-primary/20 border-t-primary animate-spin"></div>
                    <Video className="w-5 h-5 text-primary animate-pulse" />
                  </div>
                  <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Veo compiling pipeline:</h5>
                  <p className="text-[10px] font-mono text-[#94A3B8] leading-relaxed bg-[#1E293B] border border-slate-800 p-3 rounded-[12px] max-h-[100px] overflow-y-auto text-left">
                    {videoProgress}
                  </p>
                </div>
              ) : videoStatus === "error" ? (
                <div className="text-center p-4 max-w-sm">
                  <div className="text-red-400 font-bold font-mono text-xs uppercase">Veo compiling error</div>
                  <p className="text-[11px] text-red-300/80 leading-relaxed mt-2 bg-red-950/10 border border-red-900/40 p-3 rounded-[12px]">
                    {videoProgress}
                  </p>
                </div>
              ) : generatedVideoUrl ? (
                <div className="w-full flex flex-col items-center space-y-4">
                  <div className="relative border border-slate-700/60 rounded-[16px] overflow-hidden max-h-[380px] bg-black shadow-md flex justify-center">
                    <video
                      src={generatedVideoUrl}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="max-h-[380px] object-contain w-auto"
                    />
                  </div>

                  <a
                    href={generatedVideoUrl}
                    download="ayqenix_veo_video.mp4"
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-500/20 text-white font-display font-black py-3.5 rounded-[12px] text-[10px] uppercase tracking-widest hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Download className="w-4 h-4" />
                    Download Generated MP4 video
                  </a>
                </div>
              ) : (
                <div className="text-center text-text-muted space-y-2 max-w-xs font-mono uppercase text-[10px]">
                  <Play className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  No Veo video animated yet. Select an image on the left, describe your animation prompt, and hit "Animate Image".
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ENLARGE PHOTO MODAL OVERLAY */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 max-w-4xl w-full rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-2xl">
            <div className="md:w-3/5 bg-black relative aspect-[3/4] md:aspect-auto md:h-[500px] flex items-center justify-center">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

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
                    <span className="text-primary block font-bold mt-1">Camera lens / AI</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] text-text-muted uppercase tracking-widest font-mono font-bold">Observations / prompt meta</span>
                  <p className="text-white/85 font-sans text-xs leading-relaxed bg-[#1E293B] p-3 rounded-[12px] border border-slate-700/40 h-32 overflow-y-auto scrollbar-thin">
                    {selectedPhoto.notes || "No observations logged."}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={(e) => deletePhoto(selectedPhoto.id, e)}
                  className="flex-1 border-2 border-red-500/30 hover:bg-red-500/10 text-red-400 py-2.5 rounded-[12px] text-[10px] uppercase tracking-wider font-display font-bold transition-all cursor-pointer"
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

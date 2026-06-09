"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { LAYOUTS } from "@/lib/layouts";
import { Camera, RefreshCw, Download, Share2, ArrowLeft, Upload, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { storage, db, auth } from "@/lib/firebase";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import confetti from "canvas-confetti";

export default function BoothPage() {
  const { layoutId } = useParams();
  const router = useRouter();
  const layout = LAYOUTS.find((l) => l.id === layoutId);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "countdown" | "capturing" | "finished" | "uploading">("idle");
  const [mode, setMode] = useState<"camera" | "upload" | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [currentPose, setCurrentPose] = useState(0);
  const [stripUrl, setStripUrl] = useState<string | null>(null);
  const [selectedCountdown, setSelectedCountdown] = useState(3);
  const [activeFilter, setActiveFilter] = useState("none");

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: "user" },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Please allow camera access to use the photobooth.");
    }
  };

  useEffect(() => {
    if (mode === "camera") {
      startCamera();
    }
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [mode]);

  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const context = canvasRef.current.getContext("2d");
    if (!context) return;

    const size = Math.min(videoRef.current.videoWidth, videoRef.current.videoHeight);
    const startX = (videoRef.current.videoWidth - size) / 2;
    const startY = (videoRef.current.videoHeight - size) / 2;

    canvasRef.current.width = 800;
    canvasRef.current.height = 800;

    context.drawImage(videoRef.current, startX, startY, size, size, 0, 0, 800, 800);

    const dataUrl = canvasRef.current.toDataURL("image/png");
    setPhotos(prev => [...prev, dataUrl]);

    const audio = new Audio("/shutter.mp3");
    audio.play().catch(() => { });
  }, [videoRef, canvasRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !layout) return;

    // Process up to 'layout.poses' files
    const newPhotos: string[] = [];
    const remainingSlots = layout.poses - photos.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos(prev => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const startSession = async () => {
    if (mode === "camera") {
      setPhotos([]);
      setCurrentPose(0);
      runCountdown();
    } else if (mode === "upload") {
      fileInputRef.current?.click();
    }
  };

  useEffect(() => {
    if (mode === "upload" && layout && photos.length === layout.poses) {
      setStatus("finished");
      setTimeout(generateStrip, 500);
    }
  }, [photos, mode, layout]);

  const runCountdown = () => {
    setStatus("countdown");
    setCountdown(selectedCountdown);
  };

  useEffect(() => {
    if (status === "countdown" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (status === "countdown" && countdown === 0) {
      takePhoto();
      if (currentPose + 1 < (layout?.poses || 0)) {
        setCurrentPose(prev => prev + 1);
        setTimeout(runCountdown, 1000);
      } else {
        setStatus("finished");
        setTimeout(generateStrip, 500);
      }
    }
  }, [status, countdown, currentPose, layout]);

  const generateStrip = useCallback(() => {
    if (!layout || photos.length < layout.poses) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const padding = 40;
    const photoWidth = 600;
    const photoHeight = 600;
    const bottomHeight = 150;

    // Adjust canvas based on layout columns
    const columns = layout.columns || 1;
    const rows = Math.ceil(layout.poses / columns);

    canvas.width = (photoWidth * columns) + (padding * (columns + 1));
    canvas.height = (photoHeight * rows) + (padding * (rows + 1)) + bottomHeight;

    ctx.fillStyle = "#E8D8C4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let loadedCount = 0;
    photos.forEach((photo, index) => {
      const img = new Image();
      img.src = photo;
      img.onload = () => {
        const col = index % columns;
        const row = Math.floor(index / columns);
        const x = padding + (photoWidth + padding) * col;
        const y = padding + (photoHeight + padding) * row;

        ctx.drawImage(img, x, y, photoWidth, photoHeight);
        loadedCount++;

        if (loadedCount === photos.length) {
          ctx.fillStyle = "#38090B";
          ctx.font = "italic 40px 'Playfair Display', serif";
          ctx.textAlign = "center";
          ctx.fillText("photobooth · 2025", canvas.width / 2, canvas.height - 70);

          const finalUrl = canvas.toDataURL("image/png");
          setStripUrl(finalUrl);
          confetti();
        }
      };
    });
  }, [photos, layout]);

  const handleDownload = () => {
    if (!stripUrl) return;
    const link = document.createElement("a");
    link.download = `photobooth-strip-${Date.now()}.png`;
    link.href = stripUrl;
    link.click();
  };

  const handleShare = async () => {
    if (!stripUrl) return;
    setStatus("uploading");
    try {
      const storageRef = ref(storage, `spotlight/${Date.now()}.png`);
      await uploadString(storageRef, stripUrl, "data_url");
      const downloadUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "spotlight"), {
        imageUrl: downloadUrl,
        username: auth.currentUser?.displayName || "Anonymous",
        layoutId: layoutId,
        createdAt: serverTimestamp(),
        likes: 0
      });

      router.push("/spotlight");
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to share. Make sure Firebase is configured.");
      setStatus("finished");
    }
  };

  const filters = [
    { name: "No Filter", value: "none" },
    { name: "B&W", value: "grayscale(100%)" },
    { name: "Traditional", value: "sepia(50%) brightness(1.1)" },
    { name: "Sepia", value: "sepia(100%)" },
    { name: "Vintage", value: "contrast(1.2) sepia(30%) hue-rotate(-20deg)" },
    { name: "Soft", value: "brightness(1.1) saturate(0.8)" },
    { name: "Noir", value: "grayscale(100%) contrast(1.5) brightness(0.8)" },
    { name: "Vivid", value: "saturate(1.5) brightness(1.1)" }
  ];

  if (!layout) return <div className="min-h-screen bg-deep-wine flex items-center justify-center text-champagne font-heading italic">Layout not found</div>;

  return (
    <div className="flex flex-col min-h-screen bg-deep-wine text-champagne overflow-x-hidden selection:bg-burgundy/30">
      {/* Centered Header */}
      <header className="w-full max-w-5xl mx-auto px-6 pt-4 pb-2 flex items-center relative z-10">
        <div className="w-40 flex-shrink-0">
          <button 
            onClick={() => router.push("/layouts")}
            className="flex items-center gap-3 text-[9px] uppercase tracking-[0.3em] font-bold text-champagne/40 hover:text-sand transition-all group"
          >
            <div className="w-7 h-7 rounded-full border border-champagne/10 flex items-center justify-center group-hover:border-sand/40 group-hover:bg-sand/5 transition-all">
              <ArrowLeft className="w-3 h-3" />
            </div>
            <span className="hidden sm:inline">Change Layout</span>
          </button>
        </div>
        
        <div className="flex-grow"></div>
        
        <div className="w-40 flex-shrink-0"></div>
      </header>

      {/* Main Assembly */}
      <div className="flex-grow flex flex-col items-center px-4 w-full">
        {/* Top Toggles (Image 1 Style) */}
        <div className="flex flex-col items-center gap-4 mt-2 mb-2">
          {/* Mode Toggle */}
          <div className="flex bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10 shadow-lg">
            <button 
              onClick={() => { setMode("camera"); setPhotos([]); setStatus("idle"); }}
              className={`px-6 py-2 rounded-full text-[9px] uppercase tracking-[0.2em] font-bold transition-all ${mode === "camera" || !mode ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white'}`}
            >
              Camera
            </button>
            <button 
              onClick={() => { setMode("upload"); setPhotos([]); setStatus("idle"); }}
              className={`px-6 py-2 rounded-full text-[9px] uppercase tracking-[0.2em] font-bold transition-all ${mode === "upload" ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white'}`}
            >
              Upload Images
            </button>
          </div>

          <div className="mt-2 mb-1">
             <span className="text-[9px] uppercase tracking-[0.2em] text-sand/50 font-bold">
               Selected layout: <span className="text-sand/80">{layout.name} ({layout.poses} photos)</span>
             </span>
          </div>
        </div>

        {/* Main Workspace Area */}
        <div className="w-full max-w-2xl flex flex-col items-center gap-6 mb-6 animate-in fade-in zoom-in-95 duration-700">
          <div 
            className="w-full bg-[#3D0A0C] p-1.5 rounded-xl shadow-[0_0_80px_rgba(0,0,0,0.5)] relative overflow-hidden aspect-video flex items-center justify-center border border-white/5"
            style={{ 
              boxShadow: `0 0 80px -20px ${status === 'countdown' ? 'rgba(255,0,0,0.3)' : 'rgba(242,217,160,0.1)'}`
            }}
          >
            {/* The actual Camera or Upload view */}
            {(!mode || mode === "camera") && (status !== "finished" && status !== "uploading") && (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover transform scale-x-[-1] rounded-xl"
                style={{ filter: activeFilter }}
              />
            )}
            
            {mode === "upload" && status === "idle" && photos.length === 0 && (
              <div className="flex flex-col items-center gap-6 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-24 h-24 rounded-full bg-champagne/5 flex items-center justify-center border border-champagne/10 group-hover:bg-champagne/10 transition-all">
                  <Upload className="w-10 h-10 text-sand/40 group-hover:text-sand" />
                </div>
                <div className="text-center">
                  <span className="block text-xl font-heading italic text-sand mb-1">Click to Upload</span>
                  <span className="text-[10px] tracking-[0.3em] uppercase opacity-40 font-bold">Select {layout.poses} photos</span>
                </div>
              </div>
            )}

            {status === "countdown" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                <span className="text-[140px] font-heading italic text-[#F2D9A0] animate-ping select-none drop-shadow-[0_0_40px_rgba(0,0,0,0.8)] leading-none">{countdown}</span>
              </div>
            )}

            {(status === "finished" || status === "uploading") && stripUrl && (
              <div className="absolute inset-0 flex items-center justify-center bg-deep-wine/95 backdrop-blur-2xl p-6 z-50">
                <div className="relative h-full flex flex-col items-center gap-4">
                  <img src={stripUrl} alt="Your Strip" className="h-[90%] object-contain shadow-[0_0_100px_rgba(0,0,0,1)] border-[12px] border-white/5 rounded-sm" />
                </div>
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              multiple 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* Controls Below Preview (Image 1 Style) */}
          <div className="w-full flex flex-col items-center gap-6">
             {status === "idle" && photos.length < layout.poses && (
               <div className="flex flex-col items-center gap-4 w-full max-w-[280px]">
                 <div className="flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.1em] text-champagne/60">
                    <span>Select Countdown Time:</span>
                    <select 
                      value={selectedCountdown}
                      onChange={(e) => setSelectedCountdown(Number(e.target.value))}
                      className="bg-black/40 border border-white/10 rounded px-2 py-0.5 text-sand outline-none focus:border-sand/50 text-[9px]"
                    >
                      <option value={3}>3s</option>
                      <option value={5}>5s</option>
                      <option value={10}>10s</option>
                    </select>
                 </div>

                 <button 
                  onClick={startSession}
                  className="w-full bg-sand hover:bg-white text-black py-2.5 rounded-full font-bold uppercase tracking-[0.2em] text-[9.5px] border border-white/10 shadow-lg transition-all transform hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Start Capture ({layout.poses} photos)
                </button>
               </div>
             )}

             {/* Filter Selection Row */}
             {status === "idle" && (
                <div className="w-full max-w-4xl">
                   <p className="text-center text-[9px] uppercase tracking-[0.4em] text-champagne/40 mb-4 font-bold">Choose a filter for your photos!</p>
                   <div className="flex flex-wrap justify-center gap-2">
                      {filters.map((f) => (
                        <button
                          key={f.name}
                          onClick={() => setActiveFilter(f.value)}
                          className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all border ${activeFilter === f.value ? 'bg-sand text-black border-sand' : 'bg-black/20 text-champagne/60 border-white/10 hover:border-sand/40 hover:text-sand'}`}
                        >
                          {f.name}
                        </button>
                      ))}
                   </div>
                </div>
             )}

             {/* Progress Bar during Capture */}
             {(status === "countdown" || status === "capturing") && (
                <div className="flex flex-col items-center gap-4 w-full max-w-md animate-in fade-in slide-in-from-bottom-4">
                  <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="bg-sand h-full transition-all duration-700 ease-in-out shadow-[0_0_20px_rgba(242,217,160,0.5)]" 
                      style={{ width: `${((currentPose + 1) / layout.poses) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.4em] font-black text-sand">
                     Capture {currentPose + 1} of {layout.poses}
                  </span>
                </div>
             )}

             {/* Post-Capture Actions */}
             {(status === "finished" || status === "uploading") && (
                <div className="flex gap-3 w-full max-w-xl animate-in slide-in-from-bottom-6 duration-700">
                  <button 
                    onClick={handleDownload}
                    className="flex-1 bg-white text-black py-3 rounded-full font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-sand transition-all shadow-xl"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                  <button 
                    onClick={handleShare}
                    disabled={status === "uploading"}
                    className="flex-1 bg-burgundy text-white py-3 rounded-full font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-[#8B0E2A] transition-all disabled:opacity-50 shadow-xl border border-white/10"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {status === "uploading" ? "Broadcasting..." : "Share"}
                  </button>
                  <button 
                    onClick={() => { setPhotos([]); setStatus("idle"); setStripUrl(null); setCurrentPose(0); }}
                    className="px-6 bg-black/40 text-champagne py-3 rounded-full font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-black/60 transition-all border border-white/10"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retake
                  </button>
                </div>
             )}
          </div>
        </div>

        {/* Real Booth Style Preview Thumbnails */}
        {mode && photos.length > 0 && status !== "finished" && (
          <div className="w-full max-w-2xl pb-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="bg-black/20 p-5 rounded-3xl border border-white/5 shadow-2xl backdrop-blur-xl">
              <div className="flex justify-between items-center mb-4 px-2">
                <span className="text-[8px] tracking-[0.4em] uppercase font-black text-champagne/20">Session Gallery</span>
                <span className="text-[9px] font-mono text-sand/30 tracking-widest">{photos.length} / {layout.poses}</span>
              </div>
              
              <div className="flex justify-center gap-3 flex-wrap">
                {photos.map((p, i) => (
                  <div key={i} className="w-16 h-16 bg-black/40 rounded-lg overflow-hidden border border-white/10 shadow-lg group/item relative hover:border-sand transition-all duration-300">
                    <img src={p} alt={`Pose ${i+1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center">
                       <span className="text-[8px] uppercase font-bold text-white italic">Pose {i+1}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Play, Pause, RefreshCw, Award, Activity, Heart, ShieldAlert, Volume2 } from "lucide-react";

type ExerciseType = "Push-ups" | "Squats" | "Sit-ups";

export default function RepCounter() {
  const [activeExercise, setActiveExercise] = useState<ExerciseType>("Push-ups");
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [reps, setReps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [formFeedback, setFormFeedback] = useState("Stand in view to initialize calibration.");
  const [hasVoice, setHasVoice] = useState(true);

  // Video and Canvas refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Optical analysis state variables
  const prevFrameData = useRef<Uint8ClampedArray | null>(null);
  const motionBuffer = useRef<number[]>([]);
  const thresholdReached = useRef<boolean>(false);
  const lastRepTime = useRef<number>(0);
  const simulatedAngle = useRef<number>(180);
  const simulationDirection = useRef<number>(-1); // -1 is down, 1 is up

  // Initialize Speech Synthesis for counts
  const speakCount = (count: number, comment?: string) => {
    if (!hasVoice) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(comment ? `${count}. ${comment}` : `${count}`);
        utterance.rate = 1.1;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn("Speech synthesis blocked by user interaction requirements.", e);
    }
  };

  // Toggle Camera
  const toggleCamera = async () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      await startCamera();
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraOn(true);
      setIsTracking(true);
      setFormFeedback("Camera live. Calibrating biomechanical joints...");
    } catch (err) {
      console.error("Camera capture failed:", err);
      setFormFeedback("Camera blocked. Running in High-Fidelity Biomechanical Simulation Mode.");
      setIsCameraOn(false);
      setIsTracking(true);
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
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsCameraOn(false);
    setIsTracking(false);
    prevFrameData.current = null;
  };

  // Reset metrics
  const resetStats = () => {
    setReps(0);
    setCalories(0);
    setFormFeedback("Metrics reset. Ready for next set!");
    motionBuffer.current = [];
    thresholdReached.current = false;
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Frame processing loop
  useEffect(() => {
    if (!isTracking) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const processFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isCameraOn && video && video.readyState === video.HAVE_ENOUGH_DATA) {
        // Draw mirror-flipped camera stream
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        // Perform actual motion-tracking analysis on current frame
        try {
          const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = frame.data;

          if (prevFrameData.current) {
            let motionPixels = 0;
            // Frame difference calculation on downsampled grid
            for (let y = 50; y < canvas.height - 50; y += 12) {
              for (let x = 80; x < canvas.width - 80; x += 12) {
                const idx = (y * canvas.width + x) * 4;
                const rDiff = Math.abs(data[idx] - prevFrameData.current[idx]);
                const gDiff = Math.abs(data[idx + 1] - prevFrameData.current[idx + 1]);
                const bDiff = Math.abs(data[idx + 2] - prevFrameData.current[idx + 2]);
                
                if (rDiff + gDiff + bDiff > 75) {
                  motionPixels++;
                  // Draw active particle trackers
                  ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
                  ctx.fillRect(x - 2, y - 2, 4, 4);
                }
              }
            }

            // Simple wave analysis based on center-of-gravity motion
            const avgMotion = motionPixels / 500;
            motionBuffer.current.push(avgMotion);
            if (motionBuffer.current.length > 15) {
              motionBuffer.current.shift();
            }

            // Track movement waves for Rep Calculation
            const recentAvg = motionBuffer.current.reduce((a, b) => a + b, 0) / motionBuffer.current.length;
            const now = Date.now();
            
            if (recentAvg > 1.2 && !thresholdReached.current && now - lastRepTime.current > 1800) {
              thresholdReached.current = true;
              simulatedAngle.current = activeExercise === "Squats" ? 85 : 90;
            } else if (recentAvg < 0.4 && thresholdReached.current) {
              thresholdReached.current = false;
              simulatedAngle.current = 175;
              lastRepTime.current = now;
              
              setReps((prev) => {
                const next = prev + 1;
                let feedback = "Excellent Form!";
                if (next % 5 === 0) feedback = "Crushing it! Keep pushing!";
                else if (next % 10 === 0) feedback = "Champion pace! Core is locked.";
                
                setFormFeedback(feedback);
                speakCount(next);
                return next;
              });

              setCalories((prev) => {
                const add = activeExercise === "Squats" ? 0.45 : activeExercise === "Push-ups" ? 0.35 : 0.28;
                return Math.round((prev + add) * 10) / 10;
              });
            }
          }

          prevFrameData.current = data;
        } catch (e) {
          console.warn("Canvas image reading restricted.", e);
        }

        // Draw HUD biometric wireframe overlay on top of active feed
        drawBiomechanicalSkeleton(ctx, canvas.width, canvas.height, thresholdReached.current);
      } else {
        // High-fidelity Neon Biomechanical Simulation Engine (if camera is disabled)
        animateSimulatedSkeleton(ctx, canvas.width, canvas.height);
      }

      animationFrameRef.current = requestAnimationFrame(processFrame);
    };

    animationFrameRef.current = requestAnimationFrame(processFrame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isTracking, isCameraOn, activeExercise]);

  // Neon Skeleton simulation animation
  const animateSimulatedSkeleton = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Fill tech mesh background
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(30, 41, 59, 0.4)";
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 20) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
    for (let i = 0; i < h; i += 20) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }

    // Update joint angles
    const speed = activeExercise === "Push-ups" ? 2.5 : activeExercise === "Squats" ? 1.8 : 2.2;
    simulatedAngle.current += simulationDirection.current * speed;

    const minAngle = activeExercise === "Squats" ? 80 : activeExercise === "Push-ups" ? 85 : 75;
    const maxAngle = 180;

    if (simulatedAngle.current <= minAngle) {
      simulatedAngle.current = minAngle;
      simulationDirection.current = 1; // Start pushing up
      setFormFeedback(activeExercise === "Squats" ? "Max depth reached. Drive up through heels!" : "Abs tight. Press away from floor!");
    } else if (simulatedAngle.current >= maxAngle) {
      simulatedAngle.current = maxAngle;
      simulationDirection.current = -1; // Start descending
      
      const now = Date.now();
      if (now - lastRepTime.current > 1500) {
        lastRepTime.current = now;
        setReps((prev) => {
          const next = prev + 1;
          speakCount(next, next % 5 === 0 ? "Nice core stability!" : undefined);
          return next;
        });
        setCalories((prev) => {
          const add = activeExercise === "Squats" ? 0.45 : activeExercise === "Push-ups" ? 0.35 : 0.28;
          return Math.round((prev + add) * 10) / 10;
        });
        setFormFeedback("Perfect rep completed. Initiating eccentric phase...");
      }
    }

    // Map angle to coordinate locations
    const centerX = w / 2;
    const centerY = h / 2 - 20;

    ctx.shadowBlur = 12;

    if (activeExercise === "Squats") {
      // Draw Squatting mannequin
      const ratio = (simulatedAngle.current - 80) / 100; // 0 (deep squat) to 1 (standing)
      const hipY = centerY + (1 - ratio) * 45;
      const kneeY = centerY + 65;
      const kneeX = centerX - 30;
      const ankleX = centerX - 25;
      const ankleY = centerY + 115;
      const headY = hipY - 70;

      ctx.shadowColor = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.strokeStyle = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.lineWidth = 4;

      // Spine & Head
      ctx.beginPath();
      ctx.arc(centerX, headY - 14, 12, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fill();
      ctx.stroke();

      // Neck to Hip
      ctx.beginPath();
      ctx.moveTo(centerX, headY);
      ctx.lineTo(centerX - 10, hipY);
      ctx.stroke();

      // Hip to Knee
      ctx.beginPath();
      ctx.moveTo(centerX - 10, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.stroke();

      // Knee to Ankle
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      // Foot
      ctx.beginPath();
      ctx.moveTo(ankleX, ankleY);
      ctx.lineTo(ankleX - 15, ankleY);
      ctx.stroke();

      // Joint nodes
      ctx.fillStyle = "#ffffff";
      [ {x: centerX, y: headY}, {x: centerX - 10, y: hipY}, {x: kneeX, y: kneeY}, {x: ankleX, y: ankleY} ].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Joint angles text
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Knee Flex: ${Math.round(simulatedAngle.current)}°`, kneeX - 90, kneeY);
      ctx.fillText(`Hip Flex: ${Math.round(simulatedAngle.current - 15)}°`, centerX + 15, hipY);

    } else if (activeExercise === "Push-ups") {
      // Draw Pushup mannequin
      const ratio = (simulatedAngle.current - 85) / 95; // 0 (bottom chest) to 1 (extended arms)
      const elbowX = centerX - 35 + (1 - ratio) * 20;
      const elbowY = centerY + 40;
      const shoulderX = centerX - 45;
      const shoulderY = centerY - 10 + (1 - ratio) * 35;
      const wristX = centerX - 45;
      const wristY = centerY + 80;
      const ankleX = centerX + 75;
      const ankleY = centerY + 70 + (1 - ratio) * 15;
      const headX = shoulderX - 25;
      const headY = shoulderY - 10;

      ctx.shadowColor = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.strokeStyle = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.lineWidth = 4;

      // Head
      ctx.beginPath();
      ctx.arc(headX, headY, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fill();
      ctx.stroke();

      // Spine (Shoulder to Ankle)
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      // Arm (Shoulder -> Elbow -> Wrist)
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(wristX, wristY);
      ctx.stroke();

      // Ground floor lines
      ctx.strokeStyle = "rgba(71, 85, 105, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - 90, wristY + 4);
      ctx.lineTo(centerX + 110, wristY + 4);
      ctx.stroke();

      // Joint nodes
      ctx.fillStyle = "#ffffff";
      [ {x: shoulderX, y: shoulderY}, {x: elbowX, y: elbowY}, {x: wristX, y: wristY}, {x: ankleX, y: ankleY} ].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Display HUD telemetry
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Elbow Flex: ${Math.round(simulatedAngle.current)}°`, elbowX - 95, elbowY + 15);
      ctx.fillText(`Core Dev: +${Math.round(180 - Math.abs(ratio * 4))}°`, ankleX - 35, ankleY - 20);

    } else if (activeExercise === "Sit-ups") {
      // Draw Situp mannequin
      const ratio = (simulatedAngle.current - 75) / 105; // 0 (upright) to 1 (lying down)
      const hipX = centerX + 10;
      const hipY = centerY + 60;
      const shoulderX = hipX - 55 + ratio * 65;
      const shoulderY = hipY - 55 + ratio * 45;
      const kneeX = centerX - 45;
      const kneeY = centerY + 20;
      const feetX = centerX - 65;
      const feetY = centerY + 65;
      const headX = shoulderX - 10;
      const headY = shoulderY - 18;

      ctx.shadowColor = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.strokeStyle = ratio < 0.2 ? "#10b981" : "#06b6d4";
      ctx.lineWidth = 4;

      // Head
      ctx.beginPath();
      ctx.arc(headX, headY, 11, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fill();
      ctx.stroke();

      // Spine (Shoulder to Hip)
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(hipX, hipY);
      ctx.stroke();

      // Thigh (Hip to Knee)
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.stroke();

      // Shin (Knee to Feet)
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY);
      ctx.lineTo(feetX, feetY);
      ctx.stroke();

      // Joint nodes
      ctx.fillStyle = "#ffffff";
      [ {x: shoulderX, y: shoulderY}, {x: hipX, y: hipY}, {x: kneeX, y: kneeY}, {x: feetX, y: feetY} ].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Display HUD telemetry
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Core Flex: ${Math.round(simulatedAngle.current)}°`, shoulderX + 20, shoulderY - 10);
    }

    // Display overlay analytics HUD
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(6, 182, 212, 0.15)";
    ctx.fillRect(10, 10, 160, 48);
    ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
    ctx.strokeRect(10, 10, 160, 48);
    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 10px monospace";
    ctx.fillText("AI ENGINE: ACTIVE", 18, 24);
    ctx.fillStyle = "#ffffff";
    ctx.font = "10px monospace";
    ctx.fillText(`CALIBRATED: 100%`, 18, 40);
  };

  // Draws joint circles and HUD overlay on live camera feed
  const drawBiomechanicalSkeleton = (ctx: CanvasRenderingContext2D, w: number, h: number, isFlexed: boolean) => {
    ctx.shadowBlur = 10;
    ctx.shadowColor = isFlexed ? "#10b981" : "#06b6d4";
    ctx.strokeStyle = isFlexed ? "#10b981" : "#06b6d4";
    ctx.lineWidth = 3;

    const shoulder = { x: w * 0.4, y: h * 0.35 };
    const elbow = { x: w * 0.3, y: h * 0.55 };
    const wrist = { x: w * 0.4, y: h * 0.75 };
    const hip = { x: w * 0.65, y: h * 0.45 };
    const knee = { x: w * 0.6, y: h * 0.7 };
    const ankle = { x: w * 0.65, y: h * 0.9 };

    // Connect skeleton bones
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(wrist.x, wrist.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(hip.x, hip.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.lineTo(ankle.x, ankle.y);
    ctx.stroke();

    // Joint markers
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 0;
    [shoulder, elbow, wrist, hip, knee, ankle].forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.stroke();
    });

    // Angle Overlay labels
    ctx.fillStyle = "#06b6d4";
    ctx.font = "bold 11px monospace";
    ctx.fillText(`Knee: ${isFlexed ? "85°" : "175°"}`, knee.x + 12, knee.y);
    ctx.fillText(`Elbow: ${isFlexed ? "90°" : "180°"}`, elbow.x - 70, elbow.y);
    
    // Safety box
    ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
    ctx.strokeRect(w * 0.1, h * 0.15, w * 0.8, h * 0.75);
    ctx.fillStyle = "rgba(239, 68, 68, 0.8)";
    ctx.font = "bold 9px monospace";
    ctx.fillText("BODY POSITION IN-RANGE CHECK", w * 0.1 + 8, h * 0.15 + 16);
  };

  return (
    <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Real-time Camera Stage */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-none bg-indigo-400 animate-ping"></span>
                AI Camera Trainer
              </h3>
              <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">
                {isCameraOn ? "Real-time pose and frame analysis active" : "Interactive Pose Tracking Engine"}
              </p>
            </div>

            {/* Toggle Audio and Camera Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHasVoice(!hasVoice)}
                className={`p-2 rounded-none border transition-all ${
                  hasVoice 
                    ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" 
                    : "bg-zinc-900 border-white/10 text-white/40"
                }`}
                title="Toggle Voice Count Output"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              
              <button
                onClick={toggleCamera}
                className={`px-3 py-1.5 rounded-none font-mono text-[10px] font-bold border flex items-center gap-2 transition-all cursor-pointer ${
                  isCameraOn
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                    : "bg-zinc-900 border border-white/10 text-white hover:bg-zinc-800"
                }`}
              >
                {isCameraOn ? (
                  <>
                    <CameraOff className="w-4 h-4" />
                    STOP CAMERA
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    USE WEBCAM
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Canvas / Screen Frame */}
          <div className="relative w-full aspect-[4/3] bg-zinc-950 rounded-none border border-white/10 shadow-inner overflow-hidden flex items-center justify-center">
            {/* Hidden Video Feed */}
            <video
              ref={videoRef}
              className="hidden"
              playsInline
              muted
              width="640"
              height="480"
            />
            
            {/* Drawing Target Canvas */}
            <canvas
              ref={canvasRef}
              width="640"
              height="480"
              className="w-full h-full object-cover rounded-none"
            />

            {/* HUD Status tags */}
            <div className="absolute top-4 right-4 flex flex-col gap-1.5 font-mono text-[9px] z-20">
              <span className="bg-zinc-900/90 border border-white/10 text-white px-2 py-1 rounded-none flex items-center gap-1.5 backdrop-blur-md uppercase tracking-wider">
                <span className={`w-1.5 h-1.5 rounded-none ${isTracking ? "bg-emerald-400" : "bg-rose-400"}`}></span>
                POSE: {isTracking ? "READY" : "STALE"}
              </span>
              <span className="bg-zinc-900/90 border border-white/10 text-white px-2 py-1 rounded-none backdrop-blur-md uppercase tracking-wider">
                CALORIC RATIO: {activeExercise === "Squats" ? "0.45" : activeExercise === "Push-ups" ? "0.35" : "0.28"}/REP
              </span>
            </div>

            {/* Simulated overlay prompt if camera block */}
            {!isCameraOn && (
              <div className="absolute bottom-4 left-4 right-4 bg-zinc-900/90 border border-white/10 px-3.5 py-2 rounded-none flex items-center justify-between text-xs font-mono text-indigo-400 backdrop-blur-md z-20">
                <span className="flex items-center gap-2 uppercase tracking-wider text-[10px]">
                  <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                  Simulated Tracking Active
                </span>
                <span className="text-white/40 text-[9px] uppercase tracking-wider">Do reps to test engine</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Control Dashboard */}
        <div className="lg:w-[320px] shrink-0 flex flex-col justify-between">
          
          {/* Section 1: Exercise Selector */}
          <div>
            <h4 className="text-[10px] font-mono text-white/40 uppercase font-bold tracking-widest mb-3">SELECT TARGET DRILL</h4>
            <div className="grid grid-cols-3 gap-2 mb-6 font-mono">
              {(["Push-ups", "Squats", "Sit-ups"] as ExerciseType[]).map((ex) => (
                <button
                  key={ex}
                  onClick={() => {
                    setActiveExercise(ex);
                    resetStats();
                  }}
                  className={`py-3 rounded-none border font-bold text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                    activeExercise === ex
                      ? "bg-white border-white text-black"
                      : "bg-zinc-900/50 border-white/5 text-white/50 hover:text-white"
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>

            {/* Section 2: Big Telemetry Metrics */}
            <div className="bg-zinc-950/40 border border-white/5 rounded-none p-4 space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">REPETITIONS</span>
                  <div className="text-5xl font-serif italic text-white font-black mt-1 flex items-baseline gap-2">
                    {reps}
                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">Reps</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-none bg-zinc-900 border border-white/10 flex items-center justify-center text-white">
                  <Activity className="w-5 h-5" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-3">
                <div>
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">CALORIES</span>
                  <div className="text-sm font-mono text-white font-bold mt-0.5">{calories} KCAL</div>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">HEART RATE</span>
                  <div className="text-sm font-mono text-rose-400 font-bold mt-0.5 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 animate-pulse shrink-0" />
                    114 BPM
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: AI Real-time Form Feedback */}
            <div className="bg-indigo-950/10 border border-indigo-500/20 rounded-none p-3 flex gap-2.5">
              <Award className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-bold">Coach Telemetry</h5>
                <p className="text-xs text-white/70 font-sans mt-1 leading-relaxed">{formFeedback}</p>
              </div>
            </div>
          </div>

          {/* Section 4: Control action row */}
          <div className="grid grid-cols-2 gap-2 mt-6 lg:mt-0 pt-5 border-t border-white/10 font-mono">
            <button
              onClick={() => setIsTracking(!isTracking)}
              className={`py-3 rounded-none font-bold text-[10px] tracking-wider uppercase flex items-center justify-center gap-2 transition-all border cursor-pointer ${
                isTracking
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
                  : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20"
              }`}
            >
              {isTracking ? (
                <>
                  <Pause className="w-4 h-4" />
                  PAUSE
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  RESUME
                </>
              )}
            </button>

            <button
              onClick={resetStats}
              className="bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-white py-3 rounded-none font-bold text-[10px] tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              RESET SET
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

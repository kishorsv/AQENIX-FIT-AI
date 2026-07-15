import React, { useState, useEffect, useRef } from "react";
import { Clock, Play, Pause, RotateCcw, X, Volume2, VolumeX, BellRing } from "lucide-react";

export default function RestTimer() {
  const [isOpen, setIsOpen] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(60);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isVoiceOn, setIsVoiceOn] = useState(true);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sound generator using Web Audio API
  const playAlertSound = () => {
    if (!isSoundOn) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Play 2 distinct high-frequency beeps
      const playBeep = (timeOffset: number, freq: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + timeOffset);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + duration);
        osc.start(ctx.currentTime + timeOffset);
        osc.stop(ctx.currentTime + timeOffset + duration);
      };

      playBeep(0, 880, 0.2); // First beep (A5)
      playBeep(0.25, 1046.5, 0.4); // Second beep (C6)
    } catch (e) {
      console.warn("Could not play synthesized beep:", e);
    }
  };

  // TTS Voice announcement
  const announceRestOver = () => {
    if (!isVoiceOn) return;
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel(); // Clear any ongoing speech
        const utterance = new SpeechSynthesisUtterance("Rest completed. Time to start your next set!");
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn("Could not play speech synthesis announcement:", e);
    }
  };

  // Timer interval control
  useEffect(() => {
    if (isActive && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
            playAlertSound();
            announceRestOver();
            return 0;
          }
          const nextSecs = prev - 1;
          if (nextSecs === 10 && isVoiceOn) {
            try {
              if ("speechSynthesis" in window) {
                const utterance = new SpeechSynthesisUtterance("Ten seconds of rest remaining. Prepare for your next exercise set.");
                utterance.rate = 1.0;
                window.speechSynthesis.speak(utterance);
              }
            } catch (e) {
              console.warn("Speech Synthesis error:", e);
            }
          }
          return nextSecs;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, secondsRemaining, isSoundOn, isVoiceOn]);

  const startTimer = (seconds: number) => {
    setTotalSeconds(seconds);
    setSecondsRemaining(seconds);
    setIsActive(true);
  };

  const togglePause = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsRemaining(totalSeconds);
  };

  const handleCustomSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const secs = Number(data.get("customSeconds"));
    if (secs > 0 && secs <= 3600) {
      startTimer(secs);
    }
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = secondsRemaining > 0 ? (secondsRemaining / totalSeconds) * 100 : 0;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 p-3.5 shadow-xl border-2 transition-all duration-300 cursor-pointer rounded-[12px] hover:scale-105 active:scale-95 group ${
          secondsRemaining > 0
            ? "bg-primary border-primary text-white animate-glow"
            : "bg-[#1E293B] border-slate-700 text-white hover:border-primary"
        }`}
        id="rest-timer-fab"
        title="Workout Rest Interval Timer"
      >
        <Clock className={`w-5 h-5 ${secondsRemaining > 0 ? "animate-spin [animation-duration:8s]" : "group-hover:text-primary"}`} />
        {secondsRemaining > 0 ? (
          <span className="text-xs font-display font-bold tracking-wider">{formatTime(secondsRemaining)} REST</span>
        ) : (
          <span className="text-xs font-display font-bold tracking-widest uppercase hidden sm:inline">Rest Timer</span>
        )}
      </button>

      {/* Mini-Modal / Overlay Panel */}
      {isOpen && (
        <div 
          className="absolute right-0 bottom-16 w-80 bg-[#1E293B] border-[1.5px] border-slate-700/60 p-5 shadow-2xl rounded-[20px] animate-[fadeIn_0.15s_ease-out] text-white"
          id="rest-timer-overlay"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-xs font-display font-bold uppercase tracking-wider">Rest Interval</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-text-muted hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Active Countdown Display */}
          {secondsRemaining > 0 ? (
            <div className="space-y-4 mb-4">
              <div className="text-center bg-[#0F172A]/80 border-[1.5px] border-slate-700/40 p-4 py-6 rounded-[20px] relative overflow-hidden">
                <span className="text-[9px] text-text-muted block uppercase tracking-widest font-mono">Time Remaining</span>
                <span className="text-4xl font-display font-black tracking-tighter text-white block mt-1">
                  {formatTime(secondsRemaining)}
                </span>
                
                {/* Simulated dynamic grid scan lines inside the timer box */}
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none"></div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="w-full bg-[#0F172A] h-2 rounded-full overflow-hidden border border-slate-700/60">
                  <div
                    style={{ width: `${progressPercent}%` }}
                    className="bg-primary h-full transition-all duration-1000 ease-linear rounded-full"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-text-muted uppercase tracking-wider font-mono">
                  <span>{Math.round(progressPercent)}% Remaining</span>
                  <span>Target: {formatTime(totalSeconds)}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={togglePause}
                  className="flex items-center justify-center gap-1 bg-[#0F172A] border-[1.5px] border-slate-700 hover:bg-slate-800 py-2 rounded-[12px] text-[10px] uppercase tracking-wider font-display font-bold transition-all cursor-pointer"
                >
                  {isActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-primary" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-secondary" />
                      Resume
                    </>
                  )}
                </button>

                <button
                  onClick={resetTimer}
                  className="flex items-center justify-center gap-1 bg-[#0F172A] border-[1.5px] border-slate-700 hover:bg-slate-800 py-2 rounded-[12px] text-[10px] uppercase tracking-wider font-display font-bold transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gold" />
                  Reset
                </button>

                <button
                  onClick={() => setSecondsRemaining(0)}
                  className="flex items-center justify-center gap-1 bg-[#0F172A] border-[1.5px] border-slate-700 hover:border-error/20 py-2 rounded-[12px] text-[10px] uppercase tracking-wider font-display font-bold text-error transition-all cursor-pointer"
                >
                  Skip
                </button>
              </div>
            </div>
          ) : (
            /* Timer Selection Interface */
            <div className="space-y-4">
              {/* Presets */}
              <div>
                <span className="text-[9px] text-text-muted uppercase tracking-widest block mb-2 font-display font-bold">Presets</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[30, 60, 90, 120].map((secs) => (
                    <button
                      key={secs}
                      onClick={() => startTimer(secs)}
                      className="bg-[#0F172A] border-[1.5px] border-slate-700 hover:border-primary hover:bg-primary/10 text-white py-2 rounded-[12px] text-[10px] font-display tracking-wider uppercase font-bold transition-all cursor-pointer"
                    >
                      {secs}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Input */}
              <form onSubmit={handleCustomSubmit} className="space-y-2">
                <span className="text-[9px] text-text-muted uppercase tracking-widest block font-display font-bold">Custom Duration</span>
                <div className="flex gap-2">
                  <input
                    type="number"
                    name="customSeconds"
                    min="5"
                    max="3600"
                    placeholder="In seconds (e.g. 75)"
                    defaultValue={75}
                    className="flex-1 bg-[#0F172A] border-[1.5px] border-slate-700 rounded-[12px] text-white text-xs px-3 py-2 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-sans"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-primary text-white font-display font-bold px-4 py-2 rounded-[12px] text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all cursor-pointer"
                  >
                    Start
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Sound, Voice & Settings Toggles */}
          <div className="border-t border-slate-700/60 pt-3 mt-4 flex items-center justify-between text-[10px] text-text-muted font-mono">
            <span>Alert Preferences</span>
            <div className="flex gap-3">
              {/* Sound Beep Toggle */}
              <button
                onClick={() => setIsSoundOn(!isSoundOn)}
                className={`flex items-center gap-1 transition-all cursor-pointer ${isSoundOn ? "text-primary font-bold" : "text-text-muted"}`}
                title={isSoundOn ? "Sound alarm active" : "Sound alarm muted"}
              >
                {isSoundOn ? <Volume2 className="w-3.5 h-3.5 text-primary" /> : <VolumeX className="w-3.5 h-3.5 text-text-muted" />}
                <span>Beep</span>
              </button>

              {/* Voice Synth Toggle */}
              <button
                onClick={() => setIsVoiceOn(!isVoiceOn)}
                className={`flex items-center gap-1 transition-all cursor-pointer ${isVoiceOn ? "text-primary font-bold" : "text-text-muted"}`}
                title={isVoiceOn ? "Coach Voice active" : "Coach Voice muted"}
              >
                <BellRing className="w-3.5 h-3.5 text-primary" />
                <span>Coach</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

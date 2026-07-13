import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  Flame,
  Award,
  Zap,
  Gift,
  ShieldAlert,
  Coins,
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
  Lock,
  Compass
} from "lucide-react";

interface DailyLoginStrikeRateProps {
  onAddXP?: (amount: number) => void;
}

export default function DailyLoginStrikeRate({ onAddXP }: DailyLoginStrikeRateProps) {
  // Current date anchor: July 12, 2026
  const currentDay = 12;
  const daysInMonth = 31;

  // Initialize Login State for July 2026 from LocalStorage or default
  const [loginMap, setLoginMap] = useState<Record<number, boolean>>(() => {
    const saved = localStorage.getItem("ayqenix_login_map");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    // Default simulated history: user logged in most of July 1-11
    const initial: Record<number, boolean> = {};
    for (let i = 1; i <= daysInMonth; i++) {
      if (i < currentDay) {
        // High consistency simulation: miss Day 4 and Day 9, rest logged in
        initial[i] = i !== 4 && i !== 9;
      } else {
        initial[i] = false;
      }
    }
    return initial;
  });

  // Streaks & Stats State
  const [streakFreezeCount, setStreakFreezeCount] = useState<number>(() => {
    const saved = localStorage.getItem("ayqenix_streak_freezes");
    return saved ? parseInt(saved, 10) : 1; // Start with 1 free freeze
  });

  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem("ayqenix_coins");
    return saved ? parseInt(saved, 10) : 250;
  });

  const [bestStreak, setBestStreak] = useState<number>(() => {
    const saved = localStorage.getItem("ayqenix_best_streak");
    return saved ? parseInt(saved, 10) : 12;
  });

  const [activeTheme, setActiveTheme] = useState<string>("Default Dark Cosmic");
  const [claimableBoxes, setClaimableBoxes] = useState<number>(2);
  const [showNotification, setShowNotification] = useState<{ message: string; type: "success" | "info" | "reward" } | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("ayqenix_login_map", JSON.stringify(loginMap));
  }, [loginMap]);

  useEffect(() => {
    localStorage.setItem("ayqenix_streak_freezes", streakFreezeCount.toString());
  }, [streakFreezeCount]);

  useEffect(() => {
    localStorage.setItem("ayqenix_coins", coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem("ayqenix_best_streak", bestStreak.toString());
  }, [bestStreak]);

  // Helper trigger for custom feedback alerts
  const triggerNotification = (message: string, type: "success" | "info" | "reward" = "success") => {
    setShowNotification({ message, type });
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  // 1. Calculate Current Active Streak ending on July 12 (or July 11 if not logged in today yet)
  const calculateCurrentStreak = () => {
    let streak = 0;
    let checkDay = loginMap[currentDay] ? currentDay : currentDay - 1;

    while (checkDay >= 1) {
      if (loginMap[checkDay]) {
        streak++;
        checkDay--;
      } else {
        // Check if we can protect with streak freeze
        break;
      }
    }
    return streak;
  };

  const currentStreak = calculateCurrentStreak();

  // Dynamic best streak auto-update
  useEffect(() => {
    if (currentStreak > bestStreak) {
      setBestStreak(currentStreak);
    }
  }, [currentStreak]);

  // 2. Monthly Strike Rate Calculation
  // Formula: (Days Logged In ÷ Total Days in Month) * 100
  const totalDaysInMonth = daysInMonth;
  const loggedInDaysInMonth = Object.keys(loginMap).filter(d => loginMap[parseInt(d)] === true).length;
  const monthlyStrikeRate = Math.round((loggedInDaysInMonth / totalDaysInMonth) * 100);

  // 3. Yearly Strike Rate simulation (adds realistic historic depth)
  const yearlyTotalDays = 193; // Days elapsed in 2026 up to July 12
  const yearlyLoggedDays = 168 + (loginMap[currentDay] ? 1 : 0);
  const yearlyStrikeRate = Math.round((yearlyLoggedDays / yearlyTotalDays) * 100);

  // Missed and Total calculations for current month
  const missedDaysInMonth = Object.keys(loginMap).filter(d => {
    const dayNum = parseInt(d);
    return dayNum < currentDay && !loginMap[dayNum];
  }).length;

  // 4. Performance Levels classification
  const getPerformanceLevel = (rate: number) => {
    if (rate <= 20) return { label: "Inactive", color: "text-red-400 bg-red-950/20 border-red-900/30" };
    if (rate <= 40) return { label: "Low Activity", color: "text-orange-400 bg-orange-950/20 border-orange-900/30" };
    if (rate <= 60) return { label: "Moderate", color: "text-amber-400 bg-amber-950/20 border-amber-900/30" };
    if (rate <= 80) return { label: "Active", color: "text-blue-400 bg-blue-950/20 border-blue-900/30" };
    if (rate <= 95) return { label: "Excellent", color: "text-accent bg-teal-950/20 border-accent/30" };
    return { label: "Perfect", color: "text-primary bg-primary/10 border-primary/30" };
  };

  const performance = getPerformanceLevel(monthlyStrikeRate);

  // 5. Streak Milestones & Rewards definition
  const milestones = [
    { days: 1, label: "Beginner", reward: "+10 XP", claimed: currentStreak >= 1 },
    { days: 3, label: "Bronze", reward: "+30 XP", claimed: currentStreak >= 3 },
    { days: 7, label: "Silver", reward: "+70 XP", claimed: currentStreak >= 7 },
    { days: 15, label: "Gold", reward: "+150 XP", claimed: currentStreak >= 15 },
    { days: 30, label: "Platinum", reward: "+300 XP", claimed: currentStreak >= 30 },
    { days: 100, label: "Diamond", reward: "Exclusive Badge", claimed: currentStreak >= 100 },
    { days: 365, label: "Legend", reward: "Legendary Trophy", claimed: currentStreak >= 365 },
  ];

  // Core actions
  const handleLogInToday = () => {
    if (loginMap[currentDay]) {
      triggerNotification("You are already checked in for today! Returning tomorrow preserves your streak.", "info");
      return;
    }

    setLoginMap(prev => ({ ...prev, [currentDay]: true }));
    setCoins(prev => prev + 25);
    
    // Evaluate milestone payouts
    const nextStreak = currentStreak + 1;
    let xpGranted = 15; // default daily check-in XP
    let milestoneMessage = "";

    if (nextStreak === 1) { xpGranted += 10; milestoneMessage = " Beginner Streak reward achieved!"; }
    else if (nextStreak === 3) { xpGranted += 30; milestoneMessage = " Bronze Streak reward achieved!"; }
    else if (nextStreak === 7) { xpGranted += 70; milestoneMessage = " Silver Streak reward achieved!"; }
    else if (nextStreak === 15) { xpGranted += 150; milestoneMessage = " Gold Streak reward achieved!"; }
    else if (nextStreak === 30) { xpGranted += 300; milestoneMessage = " Platinum Streak reward achieved!"; }

    if (onAddXP) {
      onAddXP(xpGranted);
    }

    triggerNotification(
      `Check-In Complete! Daily Login Score 100%. Earned +${xpGranted} XP and +25 Fit Coins.${milestoneMessage}`,
      "success"
    );
  };

  // Toggle past day login logs (Simulation Engine)
  const togglePastDay = (day: number) => {
    if (day >= currentDay) return; // Cannot modify future days here

    setLoginMap(prev => {
      const isLogging = !prev[day];
      const updated = { ...prev, [day]: isLogging };
      
      if (isLogging) {
        triggerNotification(`Day ${day} simulated login restored. Monthly Strike Rate updated!`, "success");
      } else {
        // If a day is missed, notify how streak behaves
        if (streakFreezeCount > 0) {
          triggerNotification(`Day ${day} marked missed. Protected from streak loss via ACTIVE Streak Freeze!`, "info");
        } else {
          triggerNotification(`Day ${day} marked missed. Your active consecutive streak has reset.`, "info");
        }
      }
      return updated;
    });
  };

  // Claim Box action
  const handleClaimRewardBox = () => {
    if (claimableBoxes <= 0) {
      triggerNotification("No claimable reward boxes remaining. Achieve longer streaks to earn more!", "info");
      return;
    }

    setClaimableBoxes(prev => prev - 1);
    const rolls = [
      { reward: "100 Fit Coins", action: () => setCoins(c => c + 100) },
      { reward: "Streak Freeze Shield", action: () => setStreakFreezeCount(s => s + 1) },
      { reward: "Neon Slate Profile Frame", action: () => triggerNotification("Profile Frame unlocked! Head over to settings to apply.", "reward") },
      { reward: "Premium Synth Wave Theme Unlock", action: () => setActiveTheme("Premium Synth Wave") }
    ];

    const rolled = rolls[Math.floor(Math.random() * rolls.length)];
    rolled.action();
    
    if (onAddXP) {
      onAddXP(50);
    }

    triggerNotification(`Opened Daily Reward Box! Unlocked: ${rolled.reward} (+50 XP)`, "reward");
  };

  // Purchase Streak Freeze
  const buyStreakFreeze = () => {
    if (coins < 150) {
      triggerNotification("Insufficient Fit Coins. Complete workouts and check-in daily to accumulate coins.", "info");
      return;
    }
    setCoins(prev => prev - 150);
    setStreakFreezeCount(prev => prev + 1);
    triggerNotification("Purchased 1x Streak Freeze shield to protect your consistency logs!", "success");
  };

  return (
    <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[24px] p-6 lg:p-8 shadow-xl space-y-8 relative overflow-hidden">
      
      {/* Dynamic Toast Alerts inside the panel */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`absolute top-4 left-6 right-6 z-20 p-3.5 rounded-[12px] border text-xs font-mono flex items-center gap-2.5 shadow-lg ${
              showNotification.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-300"
                : showNotification.type === "reward"
                ? "bg-purple-950/90 border-purple-500/50 text-purple-300"
                : "bg-blue-950/90 border-blue-500/50 text-blue-300"
            }`}
          >
            {showNotification.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />}
            {showNotification.type === "reward" && <Sparkles className="w-4 h-4 shrink-0 text-purple-400 animate-pulse" />}
            {showNotification.type === "info" && <Info className="w-4 h-4 shrink-0 text-blue-400" />}
            <span className="flex-1">{showNotification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title & Metadata */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-700/40 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-primary/10 text-primary border border-primary/20 rounded-[8px]">
              <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
            </span>
            <h2 className="text-xl font-display font-black text-white tracking-tight uppercase">
              Daily Login Strike Rate System
            </h2>
          </div>
          <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1.5">
            Consistency analytics, streak protection rewards, and dynamic performance mapping
          </p>
        </div>

        {/* Currency & Shield Badges */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Fit Coins */}
          <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/60 px-3 py-1.5 rounded-[10px] font-mono text-[10.5px]">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-text-muted">Vault:</span>
            <span className="text-white font-bold">{coins} Coins</span>
          </div>

          {/* Theme badge */}
          <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/60 px-3 py-1.5 rounded-[10px] font-mono text-[10.5px]">
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span className="text-text-muted">Theme:</span>
            <span className="text-white font-bold uppercase tracking-wider text-[9px]">{activeTheme}</span>
          </div>
        </div>
      </div>

      {/* Grid: 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Streaks, Strike Rates, Performance Level (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
          
          {/* Main Streak & Status Box */}
          <div className="bg-[#0F172A]/50 border border-slate-700/40 rounded-[20px] p-5 space-y-4">
            
            <div className="flex justify-between items-center">
              <span className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Active Daily Log</span>
              <span className={`px-2 py-0.5 rounded-[6px] text-[9.5px] font-mono font-bold uppercase tracking-wider ${
                loginMap[currentDay]
                  ? "bg-emerald-950/30 border border-emerald-500/30 text-emerald-400"
                  : "bg-amber-950/30 border border-amber-500/30 text-amber-400 animate-pulse"
              }`}>
                {loginMap[currentDay] ? "Logged In Today" : "Awaiting Login"}
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div className="flex items-center gap-2">
                <Flame className="w-8 h-8 text-orange-400 animate-bounce" />
                <div>
                  <h3 className="text-3xl font-display font-black text-white">{currentStreak} Days</h3>
                  <p className="text-[9.5px] font-mono text-text-secondary uppercase tracking-wider">Current Streak</p>
                </div>
              </div>
              
              <div className="text-right">
                <span className="text-lg font-display font-black text-white">{bestStreak} Days</span>
                <p className="text-[9.5px] font-mono text-text-muted uppercase tracking-wider">Personal Best</p>
              </div>
            </div>

            {/* Check-In Action Button */}
            <button
              onClick={handleLogInToday}
              disabled={loginMap[currentDay]}
              className={`w-full py-3.5 rounded-[12px] font-display font-black text-[11px] uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 border shadow-md ${
                loginMap[currentDay]
                  ? "bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-400/20 hover:opacity-90 active:scale-95"
              }`}
            >
              <Zap className="w-4 h-4 text-white" />
              {loginMap[currentDay] ? "Daily Login score 100%" : "Log In & Secure Today"}
            </button>
          </div>

          {/* Monthly / Yearly Strike Rate Progress */}
          <div className="bg-[#0F172A]/30 border border-slate-700/30 rounded-[20px] p-5 space-y-4">
            <h3 className="font-mono text-[9px] text-text-muted uppercase tracking-widest">Strike Rate Analytics</h3>
            
            {/* Monthly Strike Rate */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline text-xs">
                <span className="font-bold text-[#CBD5E1]">Monthly Strike Rate</span>
                <span className="font-mono text-xs text-primary font-bold">{monthlyStrikeRate}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/30">
                <motion.div
                  className="bg-primary h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${monthlyStrikeRate}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </div>

            {/* Yearly Strike Rate */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline text-xs">
                <span className="font-bold text-[#CBD5E1]">Yearly Strike Rate</span>
                <span className="font-mono text-xs text-accent font-bold">{yearlyStrikeRate}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/30">
                <motion.div
                  className="bg-accent h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${yearlyStrikeRate}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </div>

            {/* Performance Level */}
            <div className="pt-2 flex items-center justify-between">
              <span className="font-mono text-[9px] text-text-muted uppercase tracking-wide">Performance Level:</span>
              <span className={`px-2.5 py-1 rounded-[8px] font-mono text-[10px] font-bold uppercase tracking-wider border ${performance.color}`}>
                {performance.label}
              </span>
            </div>
          </div>

          {/* Freeze Shop & Inventory */}
          <div className="bg-[#0F172A]/50 border border-slate-700/40 rounded-[20px] p-5 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-700/40 pb-2 mb-1">
              <span className="font-mono text-[9px] text-text-muted uppercase tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                Streak Protection Shield
              </span>
              <span className="font-mono text-[10px] text-blue-400 font-bold bg-blue-950/40 px-2 py-0.5 rounded-[6px] border border-blue-900/30">
                {streakFreezeCount} Left
              </span>
            </div>
            <p className="text-[10px] text-text-secondary leading-relaxed">
              If you simulate missed days, having active freezes automatically prevents your active consecutive streak from returning to 0.
            </p>
            <button
              onClick={buyStreakFreeze}
              className="w-full mt-1.5 py-2.5 px-3 bg-blue-950/40 border border-blue-800/40 hover:bg-blue-900/30 hover:border-blue-700/50 text-blue-300 font-mono text-[10px] font-bold uppercase tracking-wider rounded-[10px] cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Buy 1x Freeze Shield</span>
              <span className="text-[8px] bg-amber-400/10 border border-amber-400/20 text-amber-400 px-1.5 py-0.5 rounded-[4px]">
                150 Coins
              </span>
            </button>
          </div>

        </div>

        {/* Center Column: July 2026 Login Calendar (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-[#0F172A]/20 border border-slate-700/30 p-5 rounded-[24px] space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700/30 pb-3.5 gap-2">
            <div>
              <h3 className="font-display font-black text-xs text-white uppercase tracking-widest flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-primary" />
                July 2026 Consistency Grid
              </h3>
              <p className="text-[9px] text-text-muted font-mono uppercase mt-0.5">
                Toggle past days to simulate missed logs
              </p>
            </div>

            {/* Total Counters */}
            <div className="flex gap-2 font-mono text-[9px]">
              <span className="bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-[6px]">
                {loggedInDaysInMonth} LOGGED
              </span>
              <span className="bg-red-950/20 border border-red-900/30 text-red-400 px-2 py-0.5 rounded-[6px]">
                {missedDaysInMonth} MISSED
              </span>
            </div>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-2">
            
            {/* Days of Week Row */}
            {(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((dName, dIdx) => (
              <span key={dIdx} className="text-center font-mono text-[8px] text-text-muted uppercase tracking-widest font-black py-1">
                {dName}
              </span>
            ))}

            {/* July 2026 starts on Wednesday, so 3 empty padding slots */}
            {Array.from({ length: 3 }).map((_, padIdx) => (
              <div key={`pad-${padIdx}`} className="aspect-square bg-transparent rounded-lg"></div>
            ))}

            {/* Days 1 to 31 */}
            {Array.from({ length: daysInMonth }).map((_, dIdx) => {
              const dayNum = dIdx + 1;
              const isToday = dayNum === currentDay;
              const isFuture = dayNum > currentDay;
              const isPast = dayNum < currentDay;
              const isLogged = loginMap[dayNum];

              let borderClass = "border-slate-800/60 bg-[#0F172A]/40 text-slate-500";
              let hoverClass = "";
              let contentElement = null;

              if (isToday) {
                borderClass = isLogged
                  ? "border-emerald-500 bg-emerald-950/20 text-white font-bold shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                  : "border-primary bg-primary/10 text-white font-bold animate-pulse";
                contentElement = <span className="text-[7px] text-primary uppercase font-black tracking-widest mt-0.5 scale-90">TOD</span>;
              } else if (isPast) {
                borderClass = isLogged
                  ? "border-emerald-950 bg-emerald-950/15 text-emerald-400 hover:border-emerald-500"
                  : "border-red-950 bg-red-950/5 text-red-400/80 hover:border-red-500";
                hoverClass = "cursor-pointer active:scale-95 transition-all";
                contentElement = isLogged 
                  ? <span className="text-[7.5px] text-emerald-500/80 uppercase font-bold tracking-widest mt-0.5">OK</span>
                  : <span className="text-[7.5px] text-red-500/80 uppercase font-bold tracking-widest mt-0.5">MIS</span>;
              } else if (isFuture) {
                borderClass = "border-slate-800/40 bg-[#0F172A]/10 text-text-muted/40 cursor-not-allowed";
                contentElement = <Lock className="w-2.5 h-2.5 text-text-muted/30 mt-1" />;
              }

              return (
                <div
                  key={dIdx}
                  onClick={() => isPast && togglePastDay(dayNum)}
                  className={`aspect-square rounded-[10px] border flex flex-col items-center justify-center ${borderClass} ${hoverClass}`}
                  title={isPast ? `Day ${dayNum}: Click to toggle log` : isToday ? "Today" : `Day ${dayNum} (Future)`}
                >
                  <span className="text-xs font-mono font-bold">{dayNum}</span>
                  {contentElement}
                </div>
              );
            })}

          </div>

          {/* Interactive instruction legend */}
          <div className="bg-[#050B14] rounded-[12px] p-3 border border-slate-800/80 font-mono text-[9px] text-[#94A3B8] leading-relaxed flex items-start gap-2">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p>
              <strong>Interactive Simulator Rule:</strong> Days 1 to 11 represent past logs. Click on any past day to toggle between <strong>LOGGED (OK)</strong> and <strong>MISSED (MIS)</strong> to watch the monthly performance level, coin milestones, and reward boxes adjust dynamically.
            </p>
          </div>

        </div>

        {/* Right Column: Rewards Vault, Loot Boxes, Claimable Achievements (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
          
          {/* Daily Reward Boxes */}
          <div className="bg-gradient-to-br from-[#1E1B4B] to-[#311042] border-[1.5px] border-purple-500/30 rounded-[20px] p-5 space-y-4">
            
            <div className="flex justify-between items-center">
              <span className="font-mono text-[9px] text-purple-300 uppercase tracking-wider flex items-center gap-1">
                <Gift className="w-3.5 h-3.5 text-purple-400" />
                Loot & Reward Boxes
              </span>
              <span className="text-[10px] font-mono text-purple-200 bg-purple-900/40 border border-purple-500/20 px-2 py-0.5 rounded-[6px]">
                {claimableBoxes} Left
              </span>
            </div>

            <div className="flex items-center gap-3 py-1">
              <div className="p-3 bg-purple-950/60 rounded-[14px] border border-purple-500/20 relative animate-bounce">
                <Gift className="w-8 h-8 text-purple-400" />
                {claimableBoxes > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-primary rounded-full animate-ping"></span>
                )}
              </div>
              <div>
                <h4 className="text-xs font-display font-black text-white uppercase tracking-wider">Premium Box Key</h4>
                <p className="text-[10px] text-purple-300 leading-normal mt-0.5">Open to claim randomized custom items!</p>
              </div>
            </div>

            <button
              onClick={handleClaimRewardBox}
              disabled={claimableBoxes <= 0}
              className={`w-full py-2.5 rounded-[10px] font-display font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer border ${
                claimableBoxes <= 0
                  ? "bg-slate-800/40 border-slate-700/50 text-slate-500 cursor-not-allowed"
                  : "bg-purple-600 hover:bg-purple-700 text-white border-purple-500/40 hover:scale-[1.02] active:scale-95"
              }`}
            >
              Open Reward Box
            </button>
          </div>

          {/* Login Milestones Feed */}
          <div className="bg-[#0F172A]/40 border border-slate-700/40 rounded-[20px] p-5 space-y-3.5">
            <h3 className="font-mono text-[9px] text-text-muted uppercase tracking-widest flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              Streak Milestones
            </h3>

            <div className="space-y-2 max-h-[220px] overflow-y-auto no-scrollbar pr-1">
              {milestones.map((ms, idx) => (
                <div 
                  key={idx}
                  className={`p-2.5 rounded-[10px] border flex items-center justify-between text-[11px] transition-all ${
                    ms.claimed
                      ? "bg-emerald-950/10 border-emerald-500/20 text-emerald-300"
                      : "bg-slate-800/40 border-slate-700/30 text-text-muted"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {ms.claimed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-text-muted shrink-0" />
                    )}
                    <div>
                      <span className="font-bold block">{ms.days} Day {ms.days === 1 ? "Check" : "Streak"}</span>
                      <span className="text-[8.5px] font-mono uppercase tracking-wider text-text-secondary">{ms.label} Tier</span>
                    </div>
                  </div>
                  <span className={`font-mono text-[9px] font-black px-2 py-0.5 rounded-[4px] uppercase tracking-wider ${
                    ms.claimed 
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-slate-800 text-text-muted"
                  }`}>
                    {ms.reward}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

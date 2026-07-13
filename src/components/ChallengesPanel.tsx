import React from "react";
import { Challenge } from "../types";
import { Award, Flame, Zap, Trophy, Shield, Star, CheckCircle, ArrowRight } from "lucide-react";

interface ChallengesPanelProps {
  xp: number;
  level: number;
  streak: number;
  challenges: Challenge[];
  onCompleteChallenge: (id: string, rewardXP: number) => void;
}

const BADGES = [
  { id: "b_1", title: "Apex Beginner", desc: "Logged first workout split on Ayqenix Fit AI", icon: Shield, color: "text-blue-400 border-blue-500/20" },
  { id: "b_2", title: "Pose Pioneer", desc: "Activated AI camera tracking calibration", icon: Star, color: "text-cyan-400 border-cyan-500/20" },
  { id: "b_3", title: "Hydration Knight", desc: "Reached 3,000ml daily target 3 times", icon: Trophy, color: "text-emerald-400 border-emerald-500/20" },
  { id: "b_4", title: "Iron Olympian", desc: "Earned over 500 cumulative XP", icon: Award, color: "text-amber-400 border-amber-500/20" }
];

export default function ChallengesPanel({ xp, level, streak, challenges, onCompleteChallenge }: ChallengesPanelProps) {
  // Level up curve calculations (e.g. 500 XP per level)
  const xpNeeded = level * 350;
  const xpPercent = Math.min(100, (xp / xpNeeded) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* 1. Level progress and Streaks Card (col-span-1) */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm flex flex-col justify-between">
        <div>
          <div className="border-b border-white/10 pb-4 mb-5">
            <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-indigo-400" />
              Athlete Level Score
            </h3>
            <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">XP tracking and daily streak triggers</p>
          </div>

          <div className="flex items-center gap-5 bg-zinc-950/60 border border-white/5 p-4 rounded-none relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
            
            {/* Big Level Circle */}
            <div className="w-16 h-16 rounded-none bg-white text-black flex flex-col items-center justify-center shrink-0">
              <span className="text-[8px] font-mono leading-none font-bold uppercase tracking-wider text-black/60">Level</span>
              <span className="text-2xl font-serif italic font-black leading-none mt-1">{level}</span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Active Ranking</span>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white leading-tight mt-0.5">Vanguard</h4>
              <p className="text-[10px] text-indigo-400 font-mono mt-1">Streak: {streak} Day{streak !== 1 ? "s" : ""} active</p>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-6 space-y-2 font-mono text-xs">
            <div className="flex justify-between font-bold text-[10px] uppercase tracking-wider text-white/60">
              <span>Progression XP</span>
              <span className="text-indigo-400">{xp} / {xpNeeded} XP</span>
            </div>
            <div className="w-full bg-zinc-950 h-2.5 rounded-none overflow-hidden border border-white/10 p-0.5">
              <div
                style={{ width: `${xpPercent}%` }}
                className="bg-indigo-500 h-full transition-all"
              />
            </div>
            <div className="flex justify-between text-[9px] text-white/40 tracking-wider uppercase">
              <span>{Math.round(xpPercent)}% Completed</span>
              <span>{xpNeeded - xp} XP to Lvl {level + 1}</span>
            </div>
          </div>
        </div>

        {/* Streaks motivator block */}
        <div className="bg-zinc-950/40 p-4 border border-white/5 rounded-none mt-6 flex gap-3 text-xs leading-relaxed">
          <Flame className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-mono text-white/40 uppercase font-bold tracking-wider text-[9px]">Daily Spark Tracker</span>
            <p className="text-white/60 font-sans mt-1">
              Consistency builds kingdoms. Train, hydrate, or track macros daily to preserve your {streak}-day streak multiplier.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Active Challenges Board (col-span-1) */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
        <div className="border-b border-white/10 pb-4 mb-5 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              Daily Challenges
            </h3>
            <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Complete daily activities for high XP yields</p>
          </div>
          <span className="text-[10px] font-mono text-white/40 bg-zinc-900 border border-white/10 px-2 py-0.5 rounded-none uppercase tracking-widest">{challenges.length} Act</span>
        </div>

        {/* Challenge list */}
        <div className="space-y-3.5 max-h-[310px] overflow-y-auto pr-1">
          {challenges.map((c) => (
            <div
              key={c.id}
              className={`p-3 rounded-none border font-mono text-xs transition-all ${
                c.completed
                  ? "bg-indigo-950/10 border-indigo-500/20 text-white/80"
                  : "bg-zinc-950/40 border-white/5 text-white/70"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className={`text-[8px] px-2 py-0.5 rounded-none font-bold uppercase tracking-widest ${
                    c.category === "Push-ups" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                    c.category === "Squats" ? "bg-zinc-100/10 text-white border border-white/10" :
                    "bg-white/10 text-white border border-white/10"
                  }`}>
                    {c.category}
                  </span>
                  <h4 className="font-serif italic text-white text-sm mt-2">{c.title}</h4>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-indigo-400 font-bold">+{c.rewardXP} XP</span>
                </div>
              </div>

              <p className="text-white/50 font-sans text-xs mb-3 leading-relaxed">{c.description}</p>

              {/* Action and progress bars */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex-1">
                  <div className="flex justify-between text-[9px] text-white/30 uppercase tracking-wider mb-1">
                    <span>Progress</span>
                    <span>{c.current} / {c.target} {c.unit}</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-1 rounded-none overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, (c.current / c.target) * 100)}%` }}
                      className="bg-indigo-500 h-full"
                    />
                  </div>
                </div>

                {!c.completed ? (
                  <button
                    onClick={() => onCompleteChallenge(c.id, c.rewardXP)}
                    className="bg-zinc-900 hover:bg-white hover:text-black border border-white/10 font-mono font-bold px-3 py-1.5 rounded-none text-[10px] transition-all cursor-pointer tracking-wider uppercase"
                  >
                    Log
                  </button>
                ) : (
                  <div className="flex items-center gap-1 text-indigo-400 font-mono font-bold text-[9px] tracking-widest shrink-0 bg-indigo-500/5 px-2 py-1.5 rounded-none border border-indigo-500/20 uppercase">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Done
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Medal Room & Badging (col-span-1) */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
        <div className="border-b border-white/10 pb-4 mb-5">
          <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-indigo-400" />
            Badge Locker Room
          </h3>
          <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Unlock prestigious trophies for complete sets</p>
        </div>

        {/* Badge Grid */}
        <div className="grid grid-cols-1 gap-2.5 max-h-[310px] overflow-y-auto pr-1">
          {BADGES.map((badge, i) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className="flex items-center gap-3.5 p-3 bg-zinc-950/40 border border-white/5 rounded-none relative group overflow-hidden"
              >
                <div className="absolute inset-x-0 bottom-0 h-[1px] bg-white/20 scale-x-0 group-hover:scale-x-100 transition-all duration-300"></div>

                <div className={`w-10 h-10 rounded-none bg-zinc-900 border flex items-center justify-center shrink-0 border-white/10`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-white text-xs uppercase tracking-wider">{badge.title}</h4>
                  <p className="text-[10px] text-white/40 font-sans mt-0.5">{badge.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

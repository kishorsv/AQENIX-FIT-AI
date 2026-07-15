import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Trophy, Flame, HelpCircle } from "lucide-react";

interface Message {
  role: "user" | "coach";
  content: string;
  timestamp: string;
  groundingSources?: { title: string; uri: string }[];
}

const PRESET_QUESTIONS = [
  "How much protein do I need to build muscle?",
  "Create a 15-minute home HIIT workout.",
  "What is the best post-workout snack?",
  "How do I improve my squat posture?",
];

export default function AICoach() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "coach",
      content: "Hey champ! I'm Coach Jax, your AI Personal Trainer. What are we crushing today? Let's talk workouts, meal plans, or sports recovery science!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);
  const [useHighThinking, setUseHighThinking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of thread
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          useSearchGrounding,
          useHighThinking,
          history: messages.map((m) => ({
            role: m.role === "user" ? "user" : "model",
            content: m.content,
          })),
        }),
      });

      const data = await response.json();
      if (response.ok && data.response) {
        setMessages((prev) => [
          ...prev,
          {
            role: "coach",
            content: data.response,
            groundingSources: data.groundingSources,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error(data.error || "Communication broke down.");
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "coach",
          content: `Sorry athlete, my server link stuttered: "${err.message}". Let's try again!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm flex flex-col h-[520px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 bg-white text-black rounded-none flex items-center justify-center font-bold text-lg border border-white/10">
              Jax
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-indigo-500 rounded-none border-2 border-[#121212] animate-ping"></div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-indigo-500 rounded-none border-2 border-[#121212]"></div>
          </div>
          <div>
            <h3 className="font-serif italic text-white text-base leading-none">Coach Jax</h3>
            <span className="text-[9px] font-mono text-indigo-400 mt-1 block tracking-widest uppercase">AI Sports Performance & Nutritionist</span>
          </div>
        </div>
        
        {/* Athletic Badging */}
        <div className="hidden sm:flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-none border border-white/10 text-[9px] text-white/50 font-mono uppercase tracking-wider">
          <Flame className="w-3 h-3 text-indigo-400" />
          <span>Active Coaching Mode</span>
        </div>
      </div>

      {/* Message Thread */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin scrollbar-thumb-zinc-800">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-none flex items-center justify-center text-xs shrink-0 ${
              m.role === "user" 
                ? "bg-indigo-950/20 text-indigo-400 border border-indigo-500/20" 
                : "bg-zinc-900 border border-white/10 text-white"
            }`}>
              {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`p-3.5 rounded-none text-xs leading-relaxed ${
              m.role === "user"
                ? "bg-indigo-950/10 text-white border border-indigo-500/20"
                : "bg-zinc-900 text-white/90 border border-white/10 whitespace-pre-wrap"
            }`}>
              {m.content}
              
              {m.groundingSources && m.groundingSources.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-white/5 space-y-1">
                  <span className="text-[8px] font-mono text-[#818CF8] uppercase tracking-wider block font-black">
                    🌐 Google Search References:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {m.groundingSources.map((src, sIdx) => (
                      <a
                        key={sIdx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] px-2 py-0.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-[#A5B4FC] border border-indigo-500/20 hover:border-indigo-500/40 rounded-none transition-all flex items-center gap-1 font-mono hover:no-underline"
                      >
                        <span className="text-[8px]">🔗</span>
                        <span className="truncate max-w-[140px]">{src.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="text-[8px] font-mono text-white/30 mt-2 text-right uppercase tracking-wider">{m.timestamp}</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-none bg-zinc-900 border border-white/10 text-white flex items-center justify-center text-xs shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-zinc-900 p-4 rounded-none border border-white/10 flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-none animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-none animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-none animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Jax is calculating biometrics...</span>
            </div>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Preset clickers (Show when thread has only welcome message) */}
      {messages.length === 1 && (
        <div className="mb-4">
          <span className="text-[9px] font-mono text-white/40 uppercase tracking-wider block mb-2 font-bold flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Suggested Topics:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(q)}
                className="text-[11px] px-3 py-1.5 bg-zinc-950/40 hover:bg-zinc-900/80 text-white/70 hover:text-white border border-white/5 hover:border-indigo-500/30 rounded-none text-left transition-all cursor-pointer font-mono"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AI Config Bar */}
      <div className="mb-4 bg-zinc-950/60 p-3 border border-white/5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-black flex items-center gap-1">
          ⚙️ ENGINE PROFILE:
        </span>
        <div className="flex items-center gap-4 text-[10px] font-mono">
          <label className="flex items-center gap-2 text-white/70 hover:text-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useSearchGrounding}
              onChange={(e) => setUseSearchGrounding(e.target.checked)}
              className="accent-indigo-500 rounded-none border border-white/20 w-3.5 h-3.5 cursor-pointer"
            />
            <span className="flex items-center gap-1">
              🌐 Google Search data
            </span>
          </label>

          <label className="flex items-center gap-2 text-white/70 hover:text-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useHighThinking}
              onChange={(e) => setUseHighThinking(e.target.checked)}
              className="accent-indigo-500 rounded-none border border-white/20 w-3.5 h-3.5 cursor-pointer"
            />
            <span className="flex items-center gap-1 text-indigo-300 font-bold">
              🧠 High Thinking Mode
            </span>
          </label>
        </div>
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Coach Jax about macro advice, workout strategies..."
          className="flex-1 bg-zinc-900 border border-white/10 rounded-none px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-indigo-400 font-sans"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-none px-4 flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4 text-black" />
        </button>
      </form>
    </div>
  );
}

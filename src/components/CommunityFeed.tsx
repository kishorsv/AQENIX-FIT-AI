import React, { useState } from "react";
import { CommunityPost } from "../types";
import { Heart, MessageSquare, Send, Sparkles, User, Share2, Plus, Smile } from "lucide-react";

interface CommunityFeedProps {
  onEarnXP: (amount: number) => void;
  userProfileName: string;
}

export default function CommunityFeed({ onEarnXP, userProfileName }: CommunityFeedProps) {
  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: "p_1",
      username: "Kishor S V",
      avatar: "K",
      content: "Just calibrated the AI Camera Trainer for 45 squats in a row! Depth was 100% green on my biomechanical HUD. Leg day absolute triumph!",
      likes: 42,
      liked: false,
      comments: [
        { id: "c_1", username: "Alex Miller", text: "Incredible depth, Kishor! What was your knee bend reading?", time: "2m ago" },
        { id: "c_2", username: "Sophia Raj", text: "This inspires me to start my squatting challenge today!", time: "5m ago" }
      ],
      time: "12 mins ago",
      tag: "SquatsChallenge"
    },
    {
      id: "p_2",
      username: "Maria Silva",
      avatar: "M",
      content: "Generated a custom high-protein vegetarian diet plan from Coach Jax. Dal, Paneer, and Oats macros are completely calculated. Ready to crush muscle growth goals!",
      likes: 28,
      liked: true,
      comments: [
        { id: "c_3", username: "David K.", text: "Can you post the ingredient listings?", time: "1h ago" }
      ],
      time: "2 hours ago",
      tag: "NutritionWins"
    }
  ]);

  const [newPostText, setNewPostText] = useState("");
  const [postTag, setPostTag] = useState("WorkoutSession");
  const [activeCommentBox, setActiveCommentBox] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    const newPost: CommunityPost = {
      id: "p_" + Date.now(),
      username: userProfileName || "Kishor S V",
      avatar: (userProfileName || "Kishor S V").charAt(0).toUpperCase(),
      content: newPostText,
      likes: 0,
      liked: false,
      comments: [],
      time: "Just now",
      tag: postTag
    };

    setPosts(prev => [newPost, ...prev]);
    setNewPostText("");
    onEarnXP(30); // XP for community motivation contribution
  };

  const handleLikePost = (id: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id === id) {
          return {
            ...p,
            likes: p.liked ? p.likes - 1 : p.likes + 1,
            liked: !p.liked
          };
        }
        return p;
      })
    );
  };

  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;

    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                id: "c_" + Date.now(),
                username: userProfileName || "Kishor S V",
                text: commentInput,
                time: "Just now"
              }
            ]
          };
        }
        return p;
      })
    );

    setCommentInput("");
    setActiveCommentBox(null);
    onEarnXP(10); // Comment XP
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* 1. Left side: Create a post (col-span-1) */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm h-fit">
        <div className="border-b border-white/10 pb-4 mb-5">
          <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Share Your Journey
          </h3>
          <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Inspire and motivate other athletes</p>
        </div>

        <form onSubmit={handleCreatePost} className="space-y-4 font-mono text-xs">
          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Post Content</label>
            <textarea
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              placeholder="What athletic drills did you conquer today?"
              rows={4}
              className="w-full bg-zinc-900 border border-white/10 focus:border-indigo-400 focus:outline-none rounded-none p-3.5 text-white text-xs font-sans placeholder-white/20 resize-none"
            />
          </div>

          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Community Hashtag</label>
            <select
              value={postTag}
              onChange={(e) => setPostTag(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-none p-2.5 text-white focus:border-indigo-400 focus:outline-none text-xs font-sans cursor-pointer"
            >
              <option value="WorkoutSession">#WorkoutSession</option>
              <option value="NutritionWins">#NutritionWins</option>
              <option value="SquatsChallenge">#SquatsChallenge</option>
              <option value="BodyCorrection">#BodyCorrection</option>
              <option value="DailyMotivator">#DailyMotivator</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-white text-black font-mono font-bold py-3 rounded-none transition-all hover:bg-zinc-200 flex items-center justify-center gap-2 cursor-pointer text-[11px] uppercase tracking-[0.2em]"
          >
            <Plus className="w-4 h-4 text-black" />
            Publish To Arena
          </button>
        </form>
      </div>

      {/* 2. Global posts thread (col-span-2) */}
      <div className="lg:col-span-2 bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
        <h3 className="text-lg font-serif italic text-white flex items-center gap-2 mb-5 pb-3 border-b border-white/10">
          <Share2 className="w-4 h-4 text-indigo-400" />
          The Arena Feed
        </h3>

        <div className="space-y-6 max-h-[510px] overflow-y-auto pr-1">
          {posts.map((post) => (
            <div key={post.id} className="p-4 bg-zinc-950/40 border border-white/5 rounded-none space-y-3">
              {/* User profile row */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-none bg-zinc-900 border border-white/10 text-white font-bold flex items-center justify-center text-sm">
                    {post.avatar}
                  </div>
                  <div>
                    <h4 className="font-sans font-bold text-white text-sm">{post.username}</h4>
                    <span className="text-[9px] font-mono text-white/30 block uppercase tracking-wider">Posted {post.time}</span>
                  </div>
                </div>

                {post.tag && (
                  <span className="text-[9px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-none uppercase tracking-widest">
                    #{post.tag}
                  </span>
                )}
              </div>

              {/* Text Body */}
              <p className="text-white/80 text-sm font-sans leading-relaxed whitespace-pre-wrap">{post.content}</p>

              {/* Action Toolbar */}
              <div className="flex items-center gap-6 pt-2 border-t border-white/5 font-mono text-[10px] text-white/40 uppercase tracking-wider">
                <button
                  onClick={() => handleLikePost(post.id)}
                  className={`flex items-center gap-1.5 transition-all cursor-pointer ${
                    post.liked ? "text-rose-400 hover:text-rose-500" : "hover:text-indigo-400"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${post.liked ? "fill-rose-400 text-rose-400 border-none" : ""}`} />
                  <span>{post.likes} Likes</span>
                </button>

                <button
                  onClick={() => setActiveCommentBox(activeCommentBox === post.id ? null : post.id)}
                  className="flex items-center gap-1.5 hover:text-indigo-400 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{post.comments.length} Comments</span>
                </button>
              </div>

              {/* Sub comment threads */}
              {post.comments.length > 0 && (
                <div className="bg-zinc-950/60 p-3 rounded-none border border-white/5 space-y-2.5 text-xs">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="pb-2 border-b border-white/5 last:pb-0 last:border-b-0">
                      <div className="flex justify-between font-mono text-[9px] text-white/40 uppercase tracking-wider">
                        <span className="font-bold text-indigo-400 font-sans normal-case">{comment.username}</span>
                        <span>{comment.time}</span>
                      </div>
                      <p className="text-white/70 font-sans mt-1">{comment.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Active comment entry field */}
              {activeCommentBox === post.id && (
                <div className="flex gap-2 pt-2 border-t border-white/5 font-mono">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Write your response to this athlete..."
                    className="flex-1 bg-zinc-900 border border-white/10 rounded-none px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    className="bg-zinc-950/40 border border-white/10 hover:bg-white hover:text-black text-white/60 rounded-none px-3.5 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

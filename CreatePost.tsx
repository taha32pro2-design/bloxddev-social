import React, { useState } from "react";
import { Image, Video, X, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";

export default function CreatePost({ profile }: { profile: any }) {
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video" | "none">("none");
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaUrl(reader.result as string);
        setMediaType("image");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || loading) return;
    
    setLoading(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorUid: auth.currentUser?.uid,
        authorName: profile?.displayName || "Anonymous",
        authorEmail: auth.currentUser?.email || "",
        authorPhoto: profile?.photoURL || "",
        content: content,
        imageUrl: mediaType === "image" ? mediaUrl : "",
        videoUrl: mediaType === "video" ? mediaUrl : "",
        likeCount: 0,
        commentCount: 0,
        isPinned: false,
        createdAt: serverTimestamp()
      });
      
      // Reset
      setContent("");
      setMediaUrl("");
      setMediaType("none");
      setShowMediaInput(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-paper border border-line p-6 rounded-2xl mb-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-zinc-800 rounded-full border border-line flex-shrink-0 overflow-hidden">
            {profile?.photoURL && <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />}
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening in Bloxd?"
            className="w-full bg-transparent border-none focus:ring-0 text-zinc-100 placeholder:text-zinc-600 resize-none min-h-[100px] font-sans"
            disabled={loading}
          />
        </div>

        <AnimatePresence>
          {showMediaInput && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 items-center bg-zinc-900 border border-line p-2 rounded-xl">
                <input
                  type="text"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Paste Image or YouTube URL..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-xs font-mono"
                  disabled={loading}
                />
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as any)}
                  className="bg-zinc-800 border-none text-[10px] font-mono uppercase rounded px-2 py-1 focus:ring-0"
                  disabled={loading}
                >
                  <option value="none">Type</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
                <button 
                  type="button"
                  onClick={() => setShowMediaInput(false)}
                  className="p-1 hover:text-brand"
                  disabled={loading}
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between pt-4 border-t border-line">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                const input = document.getElementById('post-image-upload');
                input?.click();
              }}
              className="p-2 text-zinc-500 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors"
              disabled={loading}
            >
              <Image size={20} />
              <input
                type="file"
                id="post-image-upload"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowMediaInput(true);
                setMediaType("video");
              }}
              className="p-2 text-zinc-500 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors"
              disabled={loading}
            >
              <Video size={20} />
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!content.trim() || loading}
            className="flex items-center gap-2 bg-brand text-ink px-6 py-2 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
          >
            <Send size={18} />
            <span>{loading ? "Posting..." : "Post"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

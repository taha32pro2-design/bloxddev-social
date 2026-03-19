import React, { useState } from "react";
import { motion } from "motion/react";
import { Upload as UploadIcon, Package, FileCode, Image as ImageIcon, Send } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function UploadPage({ profile }: { profile: any }) {
  const [type, setType] = useState<"post" | "mod">("post");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [modCode, setModCode] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void, isText = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setter(event.target?.result as string);
    };
    if (isText) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (type === "post") {
        await addDoc(collection(db, "posts"), {
          authorUid: auth.currentUser?.uid,
          authorName: profile?.displayName || "Anonymous",
          authorPhoto: profile?.photoURL || "",
          content: description,
          imageUrl: imageUrl,
          videoUrl: videoUrl,
          likeCount: 0,
          commentCount: 0,
          isPinned: false,
          createdAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, "mods"), {
          authorUid: auth.currentUser?.uid,
          authorName: profile?.displayName || "Anonymous",
          title: title,
          description: description,
          code: modCode,
          imageUrl: imageUrl,
          createdAt: serverTimestamp()
        });
      }
      navigate("/");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, type === "post" ? "posts" : "mods");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-paper border border-line p-8 rounded-3xl shadow-2xl">
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setType("post")}
            className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
              type === "post" ? "bg-brand text-ink" : "bg-zinc-900 text-zinc-500 hover:bg-zinc-800"
            }`}
          >
            <ImageIcon size={20} /> New Post
          </button>
          <button
            onClick={() => setType("mod")}
            className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
              type === "mod" ? "bg-brand text-ink" : "bg-zinc-900 text-zinc-500 hover:bg-zinc-800"
            }`}
          >
            <Package size={20} /> New Mod
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {type === "mod" && (
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">Mod Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Better Inventory UI"
                className="w-full bg-zinc-900 border border-line rounded-xl py-3 px-4 focus:outline-none focus:border-brand transition-colors"
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              {type === "post" ? "Post Content" : "Mod Description"}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === "post" ? "What's on your mind?" : "Describe what your mod does..."}
              className="w-full bg-zinc-900 border border-line rounded-xl py-3 px-4 focus:outline-none focus:border-brand transition-colors min-h-[150px] resize-none"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">Image (Optional)</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, setImageUrl)}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="flex-1 bg-zinc-900 border border-line rounded-xl py-3 px-4 text-zinc-500 cursor-pointer hover:border-brand transition-all flex items-center justify-center gap-2"
              >
                <ImageIcon size={18} /> {imageUrl ? "Image Selected" : "Upload Image from Files"}
              </label>
              {imageUrl && (
                <div className="w-12 h-12 rounded-lg border border-line overflow-hidden">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">Video URL (Optional)</label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="w-full bg-zinc-900 border border-line rounded-xl py-3 px-4 focus:outline-none focus:border-brand transition-colors"
            />
          </div>

          {type === "mod" && (
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-widest text-zinc-500">Mod Code File</label>
              <div className="relative">
                <input
                  type="file"
                  accept=".js,.txt,.html"
                  onChange={(e) => handleFileChange(e, setModCode, true)}
                  className="hidden"
                  id="mod-upload"
                  required
                />
                <label
                  htmlFor="mod-upload"
                  className="w-full bg-zinc-900 border border-line rounded-xl py-3 px-4 text-zinc-500 cursor-pointer hover:border-brand transition-all flex items-center justify-center gap-2"
                >
                  <FileCode size={18} /> {modCode ? "Code Loaded" : "Upload Mod Code (.js, .txt, .html)"}
                </label>
              </div>
              {modCode && (
                <div className="bg-zinc-950 p-4 rounded-xl border border-line max-h-32 overflow-y-auto">
                  <pre className="text-[10px] text-zinc-400 font-mono">{modCode.slice(0, 500)}...</pre>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand text-ink py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Publishing..." : (
              <>
                <Send size={20} /> Publish to Online System
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}

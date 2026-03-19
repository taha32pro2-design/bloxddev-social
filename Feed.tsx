import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import CreatePost from "../components/CreatePost";
import { TrendingUp, Users, Trophy, Pin, Trash2, AlertTriangle, Flame, Send, Activity, Crown } from "lucide-react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  serverTimestamp,
  increment,
  setDoc
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";

interface Post {
  id: string;
  authorUid: string;
  authorName: string;
  authorEmail?: string;
  authorPhoto?: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  likeCount: number;
  commentCount: number;
  isPinned: boolean;
  createdAt: any;
  liked?: boolean;
}

function PostCard({ post, profile, onToggleLike, onTogglePin, onDeletePost }: any) {
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showComments && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showComments]);

  useEffect(() => {
    const q = query(collection(db, "posts", post.id, "comments"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(commentsData);
    });
    return () => unsubscribe();
  }, [post.id]);

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      await addDoc(collection(db, "posts", post.id, "comments"), {
        postId: post.id,
        authorUid: auth.currentUser?.uid,
        authorName: profile?.displayName || "Anonymous",
        content: commentText,
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, "posts", post.id), {
        commentCount: increment(1)
      });
      setCommentText("");
      setShowComments(true);

      // Create notification for post author
      if (post.authorUid !== auth.currentUser?.uid) {
        await addDoc(collection(db, "notifications"), {
          userId: post.authorUid,
          type: "comment",
          fromId: auth.currentUser?.uid,
          fromName: profile?.displayName || "Someone",
          postId: post.id,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `posts/${post.id}/comments`);
    }
  };

  return (
    <div 
      className={`bg-paper border ${post.isPinned ? 'border-brand shadow-[0_0_20px_rgba(0,255,157,0.1)]' : 'border-line'} p-6 rounded-3xl transition-all hover:border-zinc-700 relative group`}
    >
      {post.isPinned && (
        <div className="absolute -top-3 left-6 bg-brand text-ink px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
          <Pin size={10} /> Pinned
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <Link to={`/profiles/${post.authorUid}`} className="flex gap-3 items-center group">
          <div className="w-10 h-10 rounded-full bg-zinc-800 border border-line overflow-hidden group-hover:border-brand transition-colors">
            {post.authorPhoto && <img src={post.authorPhoto} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm flex items-center gap-1 group-hover:text-brand transition-colors">
                {post.authorName}
                {(post.authorEmail === 'taha32pro2@gmail.com' || post.authorEmail === 'taha32pro1@gmail.com' || post.authorEmail === 'mt0639180@gmail.com') && (
                  <Crown size={14} className="text-yellow-500 fill-yellow-500" />
                )}
              </h3>
            </div>
            <p className="text-zinc-500 text-[10px] font-mono">{post.createdAt?.toDate().toLocaleString() || "Just now"}</p>
          </div>
        </Link>

        {profile?.role === 'admin' && (
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => onTogglePin(post.id, post.isPinned)}
              className={`p-2 rounded-lg border border-line transition-colors ${post.isPinned ? 'bg-brand text-ink' : 'hover:bg-zinc-800 text-zinc-500'}`}
            >
              <Pin size={14} />
            </button>
            <button 
              onClick={() => onDeletePost(post.id)}
              className="p-2 rounded-lg border border-line hover:bg-red-500/20 hover:text-red-500 text-zinc-500 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <p className="text-zinc-300 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>

      {post.imageUrl && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-line">
          <img src={post.imageUrl} alt="" className="w-full h-auto max-h-[400px] object-cover" referrerPolicy="no-referrer" />
        </div>
      )}

      {post.videoUrl && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-line bg-black aspect-video">
          <iframe
            src={post.videoUrl.replace("watch?v=", "embed/")}
            className="w-full h-full"
            allowFullScreen
          />
        </div>
      )}

      <div className="flex gap-6 text-zinc-500 font-mono text-xs uppercase tracking-widest mb-4">
        <button 
          onClick={() => onToggleLike(post.id, !!post.liked)}
          className={`flex items-center gap-2 transition-colors ${post.liked ? 'text-brand' : 'hover:text-brand'}`}
        >
          Like ({post.likeCount})
        </button>
        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 transition-colors ${showComments ? 'text-brand' : 'hover:text-brand'}`}
        >
          Comment ({post.commentCount})
        </button>
        <button className="hover:text-brand flex items-center gap-2">Share</button>
      </div>

      {/* Comments List */}
      {showComments && (
        <div className="mb-4 space-y-3 pl-4 border-l border-line animate-in fade-in slide-in-from-top-2 duration-200">
          {comments.length > 0 ? comments.map((comment: any) => (
            <div key={comment.id} className="text-xs">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-zinc-300">{comment.authorName}</span>
                <span className="text-[10px] text-zinc-600 font-mono">
                  {comment.createdAt?.toDate().toLocaleString() || "Just now"}
                </span>
              </div>
              <p className="text-zinc-400">{comment.content}</p>
            </div>
          )) : (
            <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-mono">No comments yet.</p>
          )}
        </div>
      )}

      {/* Simple Comment Input */}
      <div className="flex gap-3 items-center bg-zinc-900/50 p-3 rounded-xl border border-line">
        <div className="w-6 h-6 bg-zinc-800 rounded-full border border-line overflow-hidden">
          {profile?.photoURL && <img src={profile.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
        </div>
        <input 
          ref={inputRef}
          type="text" 
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write a comment..." 
          className="flex-1 bg-transparent border-none focus:ring-0 text-xs text-zinc-300"
          onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
        />
        <button 
          onClick={handleAddComment}
          className="text-zinc-500 hover:text-brand"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}

export default function Feed({ profile }: { profile: any }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalJoined, setTotalJoined] = useState(0);

  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTotalJoined(snapshot.size);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      
      // Sort: Pinned posts first
      const sortedPosts = [...postsData].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return 0;
      });

      setPosts(sortedPosts);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "posts");
    });

    return () => unsubscribe();
  }, []);

  const toggleLike = async (postId: string, currentLiked: boolean) => {
    const likeId = `${auth.currentUser?.uid}_${postId}`;
    const likeRef = doc(db, "likes", likeId);
    const postRef = doc(db, "posts", postId);

    try {
      if (currentLiked) {
        await deleteDoc(likeRef);
        await updateDoc(postRef, { likeCount: increment(-1) });
      } else {
        await setDoc(likeRef, {
          userId: auth.currentUser?.uid,
          postId: postId,
          createdAt: serverTimestamp()
        });
        await updateDoc(postRef, { likeCount: increment(1) });

        // Create notification for post author
        const post = posts.find(p => p.id === postId);
        if (post && post.authorUid !== auth.currentUser?.uid) {
          await addDoc(collection(db, "notifications"), {
            userId: post.authorUid,
            type: "like",
            fromId: auth.currentUser?.uid,
            fromName: profile?.displayName || "Someone",
            postId: postId,
            isRead: false,
            createdAt: serverTimestamp()
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "likes");
    }
  };

  const togglePin = async (postId: string, currentPinned: boolean) => {
    if (profile?.role !== 'admin') return;
    try {
      await updateDoc(doc(db, "posts", postId), {
        isPinned: !currentPinned
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  const deletePost = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", postId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `posts/${postId}`);
    }
  };

  return (
    <div className="flex gap-8">
      <div className="flex-1 space-y-6">
        <CreatePost profile={profile} />

        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-12 text-zinc-500 font-mono text-xs uppercase tracking-widest">
              Connecting to online system...
            </div>
          ) : posts.map((post) => (
            <PostCard 
              key={post.id}
              post={post}
              profile={profile}
              onToggleLike={toggleLike}
              onTogglePin={togglePin}
              onDeletePost={deletePost}
            />
          ))}
        </div>
      </div>

      <div className="w-80 space-y-6 hidden lg:block">
        <div className="bg-paper border border-line p-6 rounded-3xl">
          <h2 className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4 flex items-center gap-2">
            <TrendingUp size={14} /> Trending Players
          </h2>
          <div className="space-y-4">
            {/* Trending zeroed out */}
            <div className="py-12 text-center text-zinc-500 font-mono text-[10px] uppercase tracking-widest">
              No trending players yet.
            </div>
          </div>
        </div>

        <div className="bg-paper border border-line p-6 rounded-3xl">
          <h2 className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4 flex items-center gap-2">
            <Activity size={14} /> Online System
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-ink p-3 rounded-2xl border border-line">
              <p className="text-[10px] text-zinc-500 uppercase mb-1">Total Joined</p>
              <p className="text-lg font-bold text-brand">{totalJoined}</p>
            </div>
            <div className="bg-ink p-3 rounded-2xl border border-line">
              <p className="text-[10px] text-zinc-500 uppercase mb-1">Live Now</p>
              <p className="text-lg font-bold text-emerald-400">{Math.floor(totalJoined * 0.1)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

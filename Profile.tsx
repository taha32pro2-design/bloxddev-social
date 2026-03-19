import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "motion/react";
import { User, Package, LayoutGrid, Mail, Trophy, Users, Heart, MessageSquare, Pin, Edit2, Save, X, Download, Camera, Crown } from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  doc, 
  setDoc, 
  addDoc,
  deleteDoc, 
  serverTimestamp,
  increment,
  updateDoc
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";

interface Post {
  id: string;
  authorUid: string;
  authorName: string;
  content: string;
  imageUrl?: string;
  likeCount: number;
  commentCount: number;
  isPinned: boolean;
  createdAt: any;
}

interface Mod {
  id: string;
  authorUid: string;
  authorName: string;
  title: string;
  description: string;
  code: string;
  imageUrl?: string;
  createdAt: any;
}

export default function Profile({ profile: initialProfile, isOwnProfile: initialIsOwnProfile }: { profile: any, isOwnProfile?: boolean }) {
  const { userId } = useParams();
  const [profile, setProfile] = useState(initialProfile);
  const [isOwnProfile, setIsOwnProfile] = useState(initialIsOwnProfile);
  const [activeTab, setActiveTab] = useState<"posts" | "mods">("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [mods, setMods] = useState<Mod[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.displayName || "");
  const [editBio, setEditBio] = useState(profile?.bio || "");
  const [editPhoto, setEditPhoto] = useState(profile?.photoURL || "");

  useEffect(() => {
    if (userId && userId !== auth.currentUser?.uid) {
      setIsOwnProfile(false);
      const unsubscribe = onSnapshot(doc(db, "users", userId), (docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data());
        }
      });
      return () => unsubscribe();
    } else if (initialIsOwnProfile || (userId === auth.currentUser?.uid)) {
      setIsOwnProfile(true);
      setProfile(initialProfile);
    } else {
      setProfile(initialProfile);
      setIsOwnProfile(initialIsOwnProfile);
    }
  }, [userId, initialProfile, initialIsOwnProfile]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName || "");
      setEditBio(profile.bio || "");
      setEditPhoto(profile.photoURL || "");
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!auth.currentUser || !isOwnProfile) return;
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, {
        displayName: editName,
        bio: editBio,
        photoURL: editPhoto
      });
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "users");
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadModAsHtml = (mod: Mod) => {
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>${mod.title} - Bloxd Dev</title>
    <style>
        body { background: #0a0a0a; color: #fff; font-family: sans-serif; padding: 40px; }
        .container { max-width: 800px; margin: 0 auto; background: #141414; padding: 30px; border-radius: 20px; border: 1px solid #222; }
        h1 { color: #00ff88; margin-top: 0; }
        .meta { color: #666; font-size: 12px; margin-bottom: 20px; }
        .code-box { background: #050505; padding: 20px; border-radius: 10px; overflow-x: auto; border: 1px solid #333; }
        pre { margin: 0; font-family: monospace; color: #ccc; }
    </style>
</head>
<body>
    <div class="container">
        <h1>${mod.title}</h1>
        <div class="meta">By ${mod.authorName} | Created: ${mod.createdAt?.toDate().toLocaleString() || "Recently"}</div>
        <p>${mod.description}</p>
        <div class="code-box">
            <pre><code>${mod.code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
        </div>
    </div>
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mod.title.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!profile?.uid) return;

    // Fetch user's posts
    const postsQuery = query(
      collection(db, "posts"), 
      where("authorUid", "==", profile.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribePosts = onSnapshot(postsQuery, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Post[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "posts");
    });

    // Fetch user's mods
    const modsQuery = query(
      collection(db, "mods"), 
      where("authorUid", "==", profile.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribeMods = onSnapshot(modsQuery, (snapshot) => {
      setMods(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Mod[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "mods");
    });

    // Check if following
    if (!isOwnProfile && auth.currentUser) {
      const followId = `${auth.currentUser.uid}_${profile.uid}`;
      const unsubscribeFollow = onSnapshot(doc(db, "follows", followId), (docSnap) => {
        setIsFollowing(docSnap.exists());
      });
      return () => {
        unsubscribePosts();
        unsubscribeMods();
        unsubscribeFollow();
      };
    }

    return () => {
      unsubscribePosts();
      unsubscribeMods();
    };
  }, [profile?.uid, isOwnProfile]);

  const toggleFollow = async () => {
    if (!auth.currentUser || isOwnProfile) return;
    const followId = `${auth.currentUser.uid}_${profile.uid}`;
    const followRef = doc(db, "follows", followId);
    const userRef = doc(db, "users", profile.uid);
    const currentUserRef = doc(db, "users", auth.currentUser.uid);

    try {
      if (isFollowing) {
        await deleteDoc(followRef);
        await updateDoc(userRef, { followerCount: increment(-1) });
        await updateDoc(currentUserRef, { followingCount: increment(-1) });
      } else {
        await setDoc(followRef, {
          followerId: auth.currentUser.uid,
          followedId: profile.uid,
          createdAt: serverTimestamp()
        });
        await updateDoc(userRef, { followerCount: increment(1) });
        await updateDoc(currentUserRef, { followingCount: increment(1) });

        // Create notification for followed user
        await addDoc(collection(db, "notifications"), {
          userId: profile.uid,
          type: "follow",
          fromId: auth.currentUser.uid,
          fromName: auth.currentUser.displayName || "Someone",
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "follows");
    }
  };

  if (!profile) return (
    <div className="text-center py-20 text-zinc-500 font-mono text-xs uppercase tracking-widest">
      Profile not found in online system...
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="bg-paper border border-line p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-brand/10" />
        
        <div className="relative flex flex-col md:flex-row items-start md:items-end gap-6 mt-12">
          <div className="relative group">
            <div className="w-32 h-32 rounded-3xl bg-zinc-900 border-4 border-paper overflow-hidden shadow-xl">
              {(isEditing ? editPhoto : profile.photoURL) && (
                <img src={isEditing ? editPhoto : profile.photoURL} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            {isEditing && (
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white" size={24} />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
              </label>
            )}
          </div>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              {isEditing ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="text-3xl font-bold tracking-tighter bg-zinc-900 border border-line rounded-lg px-2 py-1 focus:outline-none focus:border-brand w-full max-w-md"
                />
              ) : (
                <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-2">
                  {profile.displayName}
                  {(profile.email === 'taha32pro2@gmail.com' || profile.email === 'taha32pro1@gmail.com' || profile.email === 'mt0639180@gmail.com') && (
                    <Crown size={24} className="text-yellow-500 fill-yellow-500" />
                  )}
                </h1>
              )}
              {profile.role === 'admin' && (
                <span className="bg-brand text-ink text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-widest">ADMIN</span>
              )}
            </div>
            <p className="text-zinc-500 font-mono text-xs flex items-center gap-2">
              <Mail size={12} /> {profile.email}
            </p>
          </div>

          {isOwnProfile ? (
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleSaveProfile}
                    className="flex items-center gap-2 px-6 py-3 bg-brand text-ink rounded-xl font-bold hover:scale-[1.02] transition-all"
                  >
                    <Save size={18} /> Save
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="flex items-center gap-2 px-6 py-3 bg-zinc-800 text-zinc-400 border border-line rounded-xl font-bold hover:bg-zinc-700 transition-all"
                  >
                    <X size={18} /> Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-zinc-900 border border-line rounded-xl font-bold hover:border-brand transition-all"
                >
                  <Edit2 size={18} /> Edit Profile
                </button>
              )}
            </div>
          ) : (
            <button 
              onClick={toggleFollow}
              className={`px-8 py-3 rounded-xl font-bold transition-all ${
                isFollowing ? "bg-zinc-800 text-zinc-400 border border-line" : "bg-brand text-ink hover:scale-[1.02]"
              }`}
            >
              {isFollowing ? "Following" : "Follow Player"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
          {[
            { label: "Level", value: profile.level, icon: Trophy },
            { label: "Mods", value: mods.length, icon: Package },
            { label: "Followers", value: profile.followerCount, icon: Users },
            { label: "Following", value: profile.followingCount, icon: User },
          ].map((stat, i) => (
            <div key={i} className="bg-ink/50 p-4 rounded-2xl border border-line text-center">
              <stat.icon size={16} className="mx-auto mb-2 text-brand opacity-50" />
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 p-6 bg-zinc-900/50 rounded-2xl border border-line">
          {isEditing ? (
            <textarea
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder="Tell the community about yourself..."
              className="w-full bg-zinc-950 border border-line rounded-xl p-4 text-sm text-zinc-300 focus:outline-none focus:border-brand min-h-[100px]"
            />
          ) : (
            <div 
              onClick={() => isOwnProfile && setIsEditing(true)}
              className={isOwnProfile ? "cursor-pointer group relative" : ""}
            >
              <p className="text-sm text-zinc-400 leading-relaxed italic">
                "{profile.bio || "No bio set."}"
              </p>
              {isOwnProfile && (
                <div className="absolute -top-6 right-0 text-[10px] text-brand opacity-0 group-hover:opacity-100 transition-opacity font-mono uppercase">
                  Click to edit description
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex gap-4 border-b border-line">
          <button 
            onClick={() => setActiveTab("posts")}
            className={`pb-4 px-4 text-xs font-mono uppercase tracking-widest transition-all relative ${
              activeTab === "posts" ? "text-brand" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Recent Posts
            {activeTab === "posts" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-brand" />}
          </button>
          <button 
            onClick={() => setActiveTab("mods")}
            className={`pb-4 px-4 text-xs font-mono uppercase tracking-widest transition-all relative ${
              activeTab === "mods" ? "text-brand" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            My Mods
            {activeTab === "mods" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-brand" />}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeTab === "posts" ? (
            posts.length > 0 ? posts.map((post) => (
              <div key={post.id} className="bg-paper border border-line p-6 rounded-3xl hover:border-zinc-700 transition-all">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-zinc-500 text-[10px] font-mono">{post.createdAt?.toDate().toLocaleString() || "Just now"}</p>
                  {post.isPinned && <Pin size={12} className="text-brand" />}
                </div>
                <p className="text-sm text-zinc-300 mb-4 line-clamp-3">{post.content}</p>
                <div className="flex gap-4 text-zinc-500 text-[10px] font-mono uppercase">
                  <span className="flex items-center gap-1"><Heart size={10} /> {post.likeCount}</span>
                  <span className="flex items-center gap-1"><MessageSquare size={10} /> {post.commentCount}</span>
                </div>
              </div>
            )) : (
              <div className="col-span-full py-12 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                No posts shared yet.
              </div>
            )
          ) : (
            mods.length > 0 ? mods.map((mod) => (
              <div key={mod.id} className="bg-paper border border-line p-6 rounded-3xl hover:border-zinc-700 transition-all group">
                <div className="w-full aspect-video bg-zinc-900 rounded-xl mb-4 overflow-hidden border border-line">
                  {mod.imageUrl && <img src={mod.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
                </div>
                <h3 className="font-bold mb-2 group-hover:text-brand transition-colors">{mod.title}</h3>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{mod.description}</p>
                <button 
                  onClick={() => downloadModAsHtml(mod)}
                  className="w-full py-2 bg-zinc-800 text-zinc-300 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand hover:text-ink transition-all"
                >
                  <Download size={12} /> Download as HTML
                </button>
              </div>
            )) : (
              <div className="col-span-full py-12 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                No mods shared yet.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

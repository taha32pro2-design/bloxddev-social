import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, Users, Package, User, Plus, Info, UploadCloud, Bell, Download } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: "Feed", path: "/", icon: LayoutGrid },
  { name: "Profiles", path: "/profiles", icon: Users },
  { name: "Upload Live", path: "/upload", icon: UploadCloud },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Info", path: "/info", icon: Info },
  { name: "My Profile", path: "/me", icon: User },
];

export default function Navbar({ profile }: { profile: any }) {
  const location = useLocation();
  const isAdmin = profile?.role === 'admin' || 
                  profile?.email === 'mt0639180@gmail.com' || 
                  profile?.email === 'taha32pro1@gmail.com' || 
                  profile?.email === 'taha32pro2@gmail.com';

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : "??";
  };

  const downloadAppAsHtml = async () => {
    if (!isAdmin) return;
    
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bloxd Dev - Offline Snapshot</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { background-color: #050505; color: #ffffff; font-family: sans-serif; }
        .post-card { background-color: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 24px; padding: 24px; margin-bottom: 24px; }
        .brand-text { color: #00ff9d; font-family: monospace; font-weight: bold; }
    </style>
</head>
<body class="p-8 max-w-2xl mx-auto">
    <header class="mb-12 text-center">
        <h1 class="text-4xl font-bold brand-text mb-2">BLOXD DEV</h1>
        <p class="text-zinc-500 text-xs uppercase tracking-widest">Offline Community Snapshot</p>
        <p class="text-[10px] text-zinc-700 mt-2">Exported on: ${new Date().toLocaleString()}</p>
    </header>

    <div id="feed">
        ${posts.map((post: any) => `
            <div class="post-card">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="font-bold text-sm text-brand-text">${post.authorName}</h3>
                        <p class="text-zinc-500 text-[10px] font-mono">${post.createdAt?.toDate?.()?.toLocaleString() || "Recent"}</p>
                    </div>
                </div>
                <p class="text-zinc-300 text-sm leading-relaxed mb-4 whitespace-pre-wrap">${post.content}</p>
                ${post.imageUrl ? `<img src="${post.imageUrl}" class="w-full rounded-xl mb-4 border border-zinc-800" />` : ''}
                <div class="flex gap-4 text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                    <span>Likes: ${post.likeCount || 0}</span>
                    <span>Comments: ${post.commentCount || 0}</span>
                </div>
            </div>
        `).join('')}
    </div>

    <footer class="mt-12 text-center text-zinc-600 text-[10px] uppercase tracking-widest">
        &copy; ${new Date().getFullYear()} Bloxd Dev Ecosystem
    </footer>
</body>
</html>`;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BloxdDev_Snapshot_${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export app snapshot.");
    }
  };

  return (
    <nav className="fixed left-0 top-0 h-full w-20 border-r border-line bg-ink flex flex-col items-center py-8 gap-8 z-50">
      <div className="text-brand font-mono font-bold text-2xl tracking-tighter mb-4">
        BD
      </div>
      
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.name}
            to={item.path}
            className={cn(
              "p-3 rounded-xl transition-all duration-200 group relative",
              isActive ? "bg-brand/10 text-brand" : "text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800"
            )}
          >
            <item.icon size={24} />
            <span className="absolute left-24 bg-brand text-ink px-2 py-1 rounded text-xs font-bold opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap uppercase tracking-widest">
              {item.name}
            </span>
          </Link>
        );
      })}

      <div className="mt-auto flex flex-col gap-4">
        {isAdmin && (
          <button
            onClick={downloadAppAsHtml}
            className="p-3 rounded-xl text-zinc-500 hover:text-brand hover:bg-zinc-800 transition-all group relative"
          >
            <Download size={24} />
            <span className="absolute left-24 bg-brand text-ink px-2 py-1 rounded text-xs font-bold opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap uppercase tracking-widest">
              Export App
            </span>
          </button>
        )}
        <div className="w-8 h-8 rounded-full bg-zinc-800 border border-line flex items-center justify-center text-[10px] font-bold text-brand overflow-hidden">
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
          ) : (
            getInitials(profile?.displayName || "User")
          )}
        </div>
      </div>
    </nav>
  );
}

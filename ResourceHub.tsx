import { motion } from "motion/react";
import { Download, Eye, Heart, Search, Filter } from "lucide-react";

const resources = [
  { 
    id: 1, 
    title: "Cyberpunk Texture Pack", 
    author: "Neon_Ghost", 
    type: "Texture Pack",
    downloads: "4.2k",
    likes: "850",
    image: "https://picsum.photos/seed/cyber/600/400"
  },
  { 
    id: 2, 
    title: "Gothic Cathedral Blueprint", 
    author: "StoneMason", 
    type: "Schematic",
    downloads: "1.5k",
    likes: "320",
    image: "https://picsum.photos/seed/cathedral/600/400"
  },
  { 
    id: 3, 
    title: "Advanced UI Mod", 
    author: "Dev_Zero", 
    type: "Mod",
    downloads: "12k",
    likes: "2.1k",
    image: "https://picsum.photos/seed/ui/600/400"
  },
  { 
    id: 4, 
    title: "Modern House Pack", 
    author: "Architect_X", 
    type: "Schematic",
    downloads: "8.9k",
    likes: "1.4k",
    image: "https://picsum.photos/seed/house/600/400"
  },
];

export default function ResourceHub() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-8"
    >
      <header className="flex flex-col gap-6 border-b border-line pb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">RESOURCE HUB</h1>
          <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-1">
            Community created assets & tools
          </p>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
            <input 
              type="text" 
              placeholder="Search textures, schematics, mods..."
              className="w-full bg-paper border border-line rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand transition-colors font-mono text-sm"
            />
          </div>
          <button className="bg-paper border border-line p-3 rounded-xl hover:text-brand transition-colors">
            <Filter size={20} />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {["All", "Texture Packs", "Schematics", "Mods", "Scripts", "Maps"].map((cat) => (
            <button 
              key={cat}
              className="px-4 py-2 rounded-full border border-line bg-paper text-xs font-mono uppercase tracking-widest hover:border-brand hover:text-brand transition-all whitespace-nowrap"
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-6">
        {resources.map((res) => (
          <div key={res.id} className="bg-paper border border-line rounded-2xl overflow-hidden group hover:border-brand/50 transition-all">
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={res.image} 
                alt={res.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-brand text-ink px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest">
                {res.type}
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-1 group-hover:text-brand transition-colors">{res.title}</h3>
              <p className="text-zinc-500 text-xs font-mono uppercase mb-6">By {res.author}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex gap-4 text-zinc-500 font-mono text-[10px] uppercase tracking-widest">
                  <div className="flex items-center gap-1"><Download size={14} /> {res.downloads}</div>
                  <div className="flex items-center gap-1"><Heart size={14} /> {res.likes}</div>
                  <div className="flex items-center gap-1"><Eye size={14} /> Preview</div>
                </div>
                <button className="bg-zinc-800 hover:bg-brand hover:text-ink p-2 rounded-lg transition-all">
                  <Download size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

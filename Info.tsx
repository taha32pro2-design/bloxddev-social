import { motion } from "motion/react";
import { Info, Users, Shield, Zap } from "lucide-react";

export default function InfoPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12 max-w-3xl mx-auto py-12"
    >
      <header className="text-center space-y-4">
        <h1 className="text-5xl font-bold tracking-tighter text-brand">BLOXDDEV SOCIAL</h1>
        <p className="text-zinc-500 font-mono uppercase tracking-widest">The Ultimate Online Ecosystem for Bloxd.io</p>
      </header>

      <div className="grid gap-8">
        <section className="bg-paper border border-line p-8 rounded-2xl space-y-4">
          <div className="flex items-center gap-3 text-brand">
            <Info size={24} />
            <h2 className="text-xl font-bold uppercase tracking-tight">What is this?</h2>
          </div>
          <p className="text-zinc-300 leading-relaxed">
            BloxdDev Social is a centralized, real-time social platform designed specifically for the Bloxd.io community. 
            It's more than just a site—it's a living database of players, their creations, and their stories. 
            Built for performance and connectivity, it bridges the gap between developers and players.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-paper border border-line p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-brand">
              <Users size={20} />
              <h3 className="font-bold uppercase tracking-widest text-sm">Community First</h3>
            </div>
            <p className="text-zinc-400 text-sm">Connect with thousands of players, follow your favorite builders, and see their latest posts in real-time.</p>
          </div>

          <div className="bg-paper border border-line p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-brand">
              <Zap size={20} />
              <h3 className="font-bold uppercase tracking-widest text-sm">Mod Sharing</h3>
            </div>
            <p className="text-zinc-400 text-sm">Upload and download browser scripts, UI mods, and tools to enhance your Bloxd.io experience safely.</p>
          </div>

          <div className="bg-paper border border-line p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-brand">
              <Shield size={20} />
              <h3 className="font-bold uppercase tracking-widest text-sm">Moderation</h3>
            </div>
            <p className="text-zinc-400 text-sm">Our admin team (BloxdDev) ensures a safe environment by monitoring chats and removing inappropriate content.</p>
          </div>

          <div className="bg-paper border border-line p-6 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-brand">
              <Zap size={20} />
              <h3 className="font-bold uppercase tracking-widest text-sm">Real-Time</h3>
            </div>
            <p className="text-zinc-400 text-sm">Every post, comment, and follow happens instantly. No page reloads, just pure online connectivity.</p>
          </div>
        </div>

        <footer className="text-center pt-8 border-t border-line">
          <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
            Created by BloxdDev &bull; Admin: taha32pro2@gmail.com
          </p>
        </footer>
      </div>
    </motion.div>
  );
}

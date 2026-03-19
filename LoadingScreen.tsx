import { motion } from "motion/react";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-ink flex flex-col items-center justify-center z-[100]">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
        className="text-brand font-mono font-bold text-4xl tracking-tighter mb-8 text-center"
      >
        Bloxd Dev
      </motion.div>
      <div className="w-48 h-1 bg-line rounded-full overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-full h-full bg-brand"
        />
      </div>
      <p className="mt-4 text-zinc-500 font-mono text-xs uppercase tracking-[0.3em]">
        Initializing Online Systems...
      </p>
    </div>
  );
}

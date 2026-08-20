import { motion } from "framer-motion";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-noir-950">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="font-display text-3xl font-bold uppercase tracking-widest3 text-white"
        >
          Maison
          <span className="text-accent-400"> Noir</span>
        </motion.div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 200 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="mx-auto mt-4 h-px bg-accent-400"
        />
      </div>
    </div>
  );
}
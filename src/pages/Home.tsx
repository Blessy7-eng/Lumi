import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Camera, Images, LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FloatingDecor } from "@/components/FloatingDecor";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-soft">
      <div className="absolute inset-0 bg-gradient-glow" aria-hidden />
      <FloatingDecor />

      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-hero shadow-glow grid place-items-center">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">Lumi</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link to="/gallery"><Images className="w-4 h-4 mr-1" /> Gallery</Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link to="/auth"><LogIn className="w-4 h-4 mr-1" /> Sign in</Link>
            </Button>
          )}
        </div>
      </header>

      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-10 pb-24 min-h-[80vh]">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass rounded-full px-4 py-1.5 text-xs font-medium mb-6"
        >
          ✨ Your AI creative director — for events
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="font-display text-5xl sm:text-7xl md:text-8xl font-black leading-[0.95] max-w-4xl"
        >
          The cutest <span className="text-gradient">photobooth</span><br />
          you've ever met.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 max-w-xl text-base sm:text-lg text-muted-foreground"
        >
          Lumi watches your pose, suggests the perfect angle, and dusts your shot with
          aesthetic magic. Tap once. Glow forever.
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, type: "spring", stiffness: 280, damping: 18 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate("/camera")}
          className="relative mt-12 group"
          aria-label="Touch to start"
        >
          <span className="absolute inset-0 rounded-full bg-gradient-hero blur-2xl opacity-70 animate-pulse-soft" />
          <span className="relative inline-flex items-center gap-3 rounded-full bg-gradient-hero text-primary-foreground px-10 py-6 text-lg font-semibold shadow-glow">
            <Camera className="w-6 h-6" />
            Touch to start
          </span>
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-6 text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          Tap • Pose • Glow
        </motion.p>
      </section>

      <footer className="relative z-10 text-center pb-6 text-xs text-muted-foreground">
        Built for the 2026 events floor • iPad kiosk + mobile ready
      </footer>
    </main>
  );
}

import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Camera, RefreshCw, Sparkles, Wand2, User, Eye } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FILTERS, FilterId, cssFilter, applyOverlay } from "@/lib/filters";
import { POSES, suggestPose, type PoseSuggestion } from "@/lib/poses";
import { usePoseLandmarker, drawPoseSkeleton } from "@/hooks/usePose";
import { toast } from "sonner";

export default function CameraScreen() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [filter, setFilter] = useState<FilterId>("soft");
  const [pose, setPose] = useState<PoseSuggestion>(POSES[0]);
  const [showGhost, setShowGhost] = useState(true);
  const [smartBeauty, setSmartBeauty] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);

  const { result: poseResult } = usePoseLandmarker({ videoRef, enabled: showGhost && streaming });

  // Start camera
  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStreaming(true);
        }
      } catch (e) {
        setStreamError(e instanceof Error ? e.message : "Camera unavailable");
      }
    })();
    return () => { stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  // Draw pose skeleton overlay continuously
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const v = videoRef.current;
      const c = overlayRef.current;
      if (v && c && v.videoWidth) {
        if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, c.width, c.height);
          if (showGhost) drawPoseSkeleton(ctx, poseResult, c.width, c.height);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [poseResult, showGhost]);

  // Rotate suggested pose every 8s
  useEffect(() => {
    const id = setInterval(() => setPose((p) => suggestPose(p.id)), 8000);
    return () => clearInterval(id);
  }, []);

  const capture = useCallback(async () => {
    setCountdown(3);
    for (let n = 3; n > 0; n--) {
      setCountdown(n);
      await new Promise((r) => setTimeout(r, 800));
    }
    setCountdown(null);

    const v = videoRef.current;
    if (!v) return;
    const W = v.videoWidth, H = v.videoHeight;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    // Mirror horizontally to match preview
    ctx.translate(W, 0); ctx.scale(-1, 1);
    ctx.filter = cssFilter(filter);
    if (smartBeauty) ctx.filter += " blur(0.6px) brightness(1.04) saturate(1.05)";
    ctx.drawImage(v, 0, 0, W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = "none";
    applyOverlay(ctx, W, H, filter);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    sessionStorage.setItem("lumi.lastShot", dataUrl);
    sessionStorage.setItem("lumi.lastMeta", JSON.stringify({ filter, pose: pose.id, smartBeauty }));
    navigate("/preview");
  }, [filter, smartBeauty, pose.id, navigate]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <header className="absolute top-0 inset-x-0 z-30 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="rounded-full glass">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <ThemeToggle />
      </header>

      {/* Video stage */}
      <section className="relative h-screen w-full grid place-items-center">
        <div className="relative w-full max-w-[640px] aspect-[3/4] md:aspect-square mx-auto rounded-3xl overflow-hidden glass-strong">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            style={{ filter: cssFilter(filter) + (smartBeauty ? " blur(0.5px) brightness(1.04) saturate(1.05)" : "") }}
          />
          <canvas ref={overlayRef} className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none" />

          {/* Pose suggestion */}
          <motion.div
            key={pose.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-1.5 text-xs flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="font-medium">Try: <span className="text-primary">{pose.emoji} {pose.name}</span></span>
            <span className="hidden sm:inline text-muted-foreground">— {pose.hint}</span>
          </motion.div>

          {/* Countdown */}
          <AnimatePresence>
            {countdown !== null && (
              <motion.div
                key={countdown}
                initial={{ opacity: 0, scale: 1.4 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className="absolute inset-0 grid place-items-center"
              >
                <span className="font-display text-[10rem] font-black text-gradient drop-shadow-2xl">{countdown}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {streamError && (
            <div className="absolute inset-0 grid place-items-center bg-background/90 p-6 text-center">
              <div>
                <p className="font-semibold mb-2">Camera unavailable</p>
                <p className="text-sm text-muted-foreground">{streamError}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom controls */}
      <div className="absolute bottom-0 inset-x-0 z-20 p-4 sm:p-6">
        <div className="max-w-2xl mx-auto glass-strong rounded-3xl p-4">
          {/* Filter strip */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none">
            {FILTERS.map((f) => (
              <motion.button
                key={f.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-2xl px-3 py-2 text-xs font-medium border transition ${
                  filter === f.id
                    ? "bg-gradient-hero text-primary-foreground border-transparent shadow-glow"
                    : "bg-card/60 border-border hover:bg-card"
                }`}
              >
                <span className="mr-1">{f.emoji}</span>{f.label}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs">
                <Switch checked={showGhost} onCheckedChange={setShowGhost} />
                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Ghost guide</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <Switch checked={smartBeauty} onCheckedChange={setSmartBeauty} />
                <span className="flex items-center gap-1"><Wand2 className="w-3.5 h-3.5" /> Smart beauty</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setPose(suggestPose(pose.id))} className="rounded-full">
                <RefreshCw className="w-4 h-4" />
              </Button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                onClick={capture}
                disabled={!streaming || countdown !== null}
                className="relative h-16 w-16 rounded-full bg-gradient-hero shadow-glow grid place-items-center disabled:opacity-50"
                aria-label="Capture"
              >
                <span className="absolute inset-1 rounded-full border-2 border-primary-foreground/80" />
                <Camera className="w-6 h-6 text-primary-foreground" />
              </motion.button>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Switch effects">
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

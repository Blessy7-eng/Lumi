import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, Save, QrCode, Share2, Trash2, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Preview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [shot, setShot] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ filter?: string; pose?: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    const data = sessionStorage.getItem("lumi.lastShot");
    const m = sessionStorage.getItem("lumi.lastMeta");
    if (!data) { navigate("/camera"); return; }
    setShot(data);
    if (m) setMeta(JSON.parse(m));
    const t = setTimeout(() => setRevealed(true), 250);
    return () => clearTimeout(t);
  }, [navigate]);

  const dataUrlToBlob = async (durl: string) => (await fetch(durl)).blob();

  const download = async () => {
    if (!shot) return;
    const blob = await dataUrlToBlob(shot);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `lumi-${Date.now()}.jpg`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("Downloaded ✨");
  };

  const saveAndShare = async (mode: "save" | "qr" | "share") => {
    if (!shot) return;
    if (!user) {
      sessionStorage.setItem("lumi.pendingAction", mode);
      toast("Sign in to save your shot", { description: "Just one tap." });
      navigate("/auth?next=/preview");
      return;
    }
    setSaving(true);
    try {
      const blob = await dataUrlToBlob(shot);
      const path = `${user.id}/${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage.from("photos").upload(path, blob, {
        contentType: "image/jpeg", upsert: false,
      });
      if (up.error) throw up.error;
      const { error: insErr } = await supabase.from("photos").insert({
        user_id: user.id,
        storage_path: path,
        filter_name: meta?.filter ?? null,
        pose_name: meta?.pose ?? null,
        theme: document.documentElement.getAttribute("data-theme"),
      });
      if (insErr) throw insErr;
      const { data: pub } = supabase.storage.from("photos").getPublicUrl(path);
      const url = pub.publicUrl;
      setQrUrl(url);
      toast.success("Saved to your gallery");

      if (mode === "qr") setQrOpen(true);
      if (mode === "share") {
        const shareUrl = `https://wa.me/?text=${encodeURIComponent("Look at my Lumi shot ✨ " + url)}`;
        window.open(shareUrl, "_blank");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const retake = () => {
    sessionStorage.removeItem("lumi.lastShot");
    sessionStorage.removeItem("lumi.lastMeta");
    navigate("/camera");
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-soft">
      <div className="absolute inset-0 bg-gradient-glow opacity-60" aria-hidden />
      <header className="relative z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="rounded-full glass">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <span className="font-display font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> Your reveal
        </span>
        <span className="w-9" />
      </header>

      <section className="relative z-10 px-4 pb-32">
        <div className="max-w-md mx-auto">
          <AnimatePresence>
            {shot && revealed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, rotate: -2, y: 30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 22, mass: 0.8 }}
                className="relative rounded-[2rem] overflow-hidden shadow-glow glass-strong p-3"
              >
                <img src={shot} alt="Your photo" className="w-full rounded-2xl block" />
                {meta && (
                  <div className="flex gap-2 px-1 pt-3 pb-1 text-xs text-muted-foreground">
                    {meta.filter && <span className="glass rounded-full px-2.5 py-1">✨ {meta.filter}</span>}
                    {meta.pose && <span className="glass rounded-full px-2.5 py-1">📸 {meta.pose}</span>}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <div className="fixed bottom-0 inset-x-0 z-20 p-4">
        <div className="max-w-md mx-auto glass-strong rounded-3xl p-3 grid grid-cols-5 gap-2">
          <ActionBtn icon={<Trash2 className="w-4 h-4" />} label="Retake" onClick={retake} />
          <ActionBtn icon={<Download className="w-4 h-4" />} label="Save" onClick={download} />
          <ActionBtn primary icon={<Save className="w-5 h-5" />} label="Gallery" onClick={() => saveAndShare("save")} disabled={saving} />
          <ActionBtn icon={<QrCode className="w-4 h-4" />} label="QR" onClick={() => saveAndShare("qr")} disabled={saving} />
          <ActionBtn icon={<Share2 className="w-4 h-4" />} label="Share" onClick={() => saveAndShare("share")} disabled={saving} />
        </div>
      </div>

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="glass-strong border-0 max-w-xs rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-center font-display">Scan to download</DialogTitle>
          </DialogHeader>
          {qrUrl && (
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-4 rounded-2xl">
                <QRCodeSVG value={qrUrl} size={200} />
              </div>
              <p className="text-xs text-muted-foreground text-center break-all">{qrUrl}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function ActionBtn({
  icon, label, onClick, primary, disabled,
}: { icon: React.ReactNode; label: string; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition disabled:opacity-50 ${
        primary
          ? "bg-gradient-hero text-primary-foreground shadow-glow"
          : "bg-card/60 hover:bg-card text-foreground"
      }`}
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  );
}

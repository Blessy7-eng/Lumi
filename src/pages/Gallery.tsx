import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Camera, LogOut, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Photo = { id: string; storage_path: string; created_at: string; filter_name: string | null; pose_name: string | null; url: string };

export default function Gallery() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/auth?next=/gallery", { replace: true }); return; }
    (async () => {
      const { data, error } = await supabase
        .from("photos").select("*").order("created_at", { ascending: false });
      if (error) { toast.error(error.message); setBusy(false); return; }
      const withUrls: Photo[] = (data ?? []).map((p) => {
        const { data: pub } = supabase.storage.from("photos").getPublicUrl(p.storage_path);
        return { ...p, url: pub.publicUrl };
      });
      setPhotos(withUrls);
      setBusy(false);
    })();
  }, [user, loading, navigate]);

  const remove = async (p: Photo) => {
    if (!confirm("Delete this shot?")) return;
    const { error: dbErr } = await supabase.from("photos").delete().eq("id", p.id);
    if (dbErr) return toast.error(dbErr.message);
    await supabase.storage.from("photos").remove([p.storage_path]);
    setPhotos((arr) => arr.filter((x) => x.id !== p.id));
    toast.success("Deleted");
  };

  return (
    <main className="relative min-h-screen bg-gradient-soft">
      <header className="sticky top-0 z-10 glass border-b border-border/50">
        <div className="max-w-5xl mx-auto flex items-center justify-between p-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> My Gallery
          </h1>
          <Button variant="ghost" size="icon" onClick={signOut} className="rounded-full" aria-label="Sign out">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <section className="max-w-5xl mx-auto p-4 sm:p-6">
        {busy ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-3">🌸</div>
            <p className="font-display text-2xl font-bold mb-2">No shots yet</p>
            <p className="text-sm text-muted-foreground mb-6">Tap below to start glowing.</p>
            <Button asChild className="rounded-full bg-gradient-hero text-primary-foreground shadow-glow">
              <Link to="/camera"><Camera className="w-4 h-4 mr-2" /> Start photobooth</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {photos.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.4), type: "spring", stiffness: 240, damping: 22 }}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden glass-strong"
              >
                <img src={p.url} alt="Saved photo" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                <button
                  onClick={() => remove(p)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition glass rounded-full p-1.5"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {(p.filter_name || p.pose_name) && (
                  <div className="absolute bottom-0 inset-x-0 p-2 flex flex-wrap gap-1 bg-gradient-to-t from-black/60 to-transparent">
                    {p.filter_name && <span className="text-[10px] glass rounded-full px-2 py-0.5 text-white">{p.filter_name}</span>}
                    {p.pose_name && <span className="text-[10px] glass rounded-full px-2 py-0.5 text-white">{p.pose_name}</span>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

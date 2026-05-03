import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function Auth() {
  const [params] = useSearchParams();
  const next = params.get("next") || "/gallery";
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) navigate(next, { replace: true }); }, [user, next, navigate]);

  const signIn = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error(error.message);
  };

  const signUp = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: `${window.location.origin}${next}` },
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Check your email to confirm.");
  };

  const google = async () => {
    setBusy(true);
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}${next}` });
    if (r.error) { setBusy(false); toast.error(r.error.message); }
  };

  return (
    <main className="relative min-h-screen grid place-items-center bg-gradient-soft px-4">
      <div className="absolute inset-0 bg-gradient-glow opacity-50" aria-hidden />
      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="absolute top-4 left-4 rounded-full glass">
        <ArrowLeft className="w-5 h-5" />
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative w-full max-w-sm glass-strong rounded-3xl p-7"
      >
        <div className="flex justify-center mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-hero shadow-glow grid place-items-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
        </div>
        <h1 className="font-display text-3xl font-bold text-center">Welcome to Lumi</h1>
        <p className="text-center text-sm text-muted-foreground mt-1 mb-6">Save shots & build your gallery.</p>

        <Button onClick={google} disabled={busy} variant="outline" className="w-full rounded-full mb-5 bg-card hover:bg-card/80">
          <GoogleIcon /> Continue with Google
        </Button>

        <div className="flex items-center gap-3 my-4 text-xs text-muted-foreground">
          <span className="flex-1 h-px bg-border" /> or email <span className="flex-1 h-px bg-border" />
        </div>

        <Tabs defaultValue="signin">
          <TabsList className="grid grid-cols-2 w-full rounded-full bg-secondary/60">
            <TabsTrigger value="signin" className="rounded-full">Sign in</TabsTrigger>
            <TabsTrigger value="signup" className="rounded-full">Sign up</TabsTrigger>
          </TabsList>

          <Form email={email} setEmail={setEmail} password={password} setPassword={setPassword} />

          <TabsContent value="signin">
            <Button onClick={signIn} disabled={busy || !email || !password} className="w-full rounded-full bg-gradient-hero text-primary-foreground shadow-glow">
              Sign in
            </Button>
          </TabsContent>
          <TabsContent value="signup">
            <Button onClick={signUp} disabled={busy || !email || !password} className="w-full rounded-full bg-gradient-hero text-primary-foreground shadow-glow">
              Create account
            </Button>
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
}

function Form({ email, setEmail, password, setPassword }: any) {
  return (
    <div className="space-y-3 my-4">
      <div>
        <Label htmlFor="email" className="text-xs">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9 rounded-full" placeholder="you@event.com" />
        </div>
      </div>
      <div>
        <Label htmlFor="password" className="text-xs">Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 rounded-full" placeholder="••••••••" />
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
  );
}

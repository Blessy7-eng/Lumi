import { motion } from "framer-motion";
import { useTheme } from "@/hooks/useTheme";
import { THEMES } from "@/lib/themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="glass rounded-full p-1.5 flex items-center gap-1">
      {THEMES.map((t) => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className="relative px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            aria-label={`Theme ${t.label}`}
          >
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="absolute inset-0 rounded-full bg-gradient-hero shadow-glow"
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
              />
            )}
            <span className={`relative z-10 ${active ? "text-primary-foreground" : "text-foreground/70"}`}>
              <span className="mr-1">{t.emoji}</span>{t.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

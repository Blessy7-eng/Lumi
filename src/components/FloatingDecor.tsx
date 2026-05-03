import { motion } from "framer-motion";

const items = [
  { e: "🌸", x: "8%",  y: "18%", d: 0,   s: 1.0 },
  { e: "💖", x: "82%", y: "12%", d: 0.6, s: 1.1 },
  { e: "✨", x: "20%", y: "70%", d: 1.1, s: 0.9 },
  { e: "🪞", x: "70%", y: "75%", d: 0.3, s: 1.0 },
  { e: "🎀", x: "50%", y: "8%",  d: 0.9, s: 0.95 },
  { e: "🫧", x: "12%", y: "45%", d: 1.4, s: 1.05 },
  { e: "🌷", x: "88%", y: "50%", d: 0.4, s: 1.0 },
];

export function FloatingDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((it, i) => (
        <motion.div
          key={i}
          className="absolute text-4xl md:text-5xl select-none"
          style={{ left: it.x, top: it.y }}
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{
            opacity: 0.9,
            y: [0, -18, 0],
            scale: it.s,
            rotate: [0, 6, -4, 0],
          }}
          transition={{
            opacity: { delay: it.d, duration: 0.6 },
            y: { delay: it.d, duration: 6 + i * 0.3, repeat: Infinity, ease: "easeInOut" },
            rotate: { delay: it.d, duration: 8 + i * 0.4, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          {it.e}
        </motion.div>
      ))}
    </div>
  );
}

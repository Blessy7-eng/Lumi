// Real-time canvas filters for the photobooth.
// Each filter takes a source <video>/<image> + draws to a destination canvas.

export type FilterId = "none" | "soft" | "blush" | "lofi" | "noir" | "dream";

export const FILTERS: { id: FilterId; label: string; emoji: string }[] = [
  { id: "none", label: "Pure", emoji: "✨" },
  { id: "soft", label: "Soft Skin", emoji: "🌷" },
  { id: "blush", label: "Blush", emoji: "🍑" },
  { id: "dream", label: "Dream", emoji: "💫" },
  { id: "lofi", label: "Lofi", emoji: "🪻" },
  { id: "noir", label: "Noir", emoji: "🖤" },
];

/** Returns a CSS filter string for live preview (cheap, GPU-accelerated). */
export function cssFilter(id: FilterId): string {
  switch (id) {
    case "soft":  return "contrast(0.97) saturate(1.05) brightness(1.05) blur(0.4px)";
    case "blush": return "saturate(1.18) brightness(1.06) contrast(1.02) hue-rotate(-6deg)";
    case "dream": return "saturate(1.1) brightness(1.08) contrast(0.95) blur(0.6px)";
    case "lofi":  return "saturate(0.85) brightness(0.98) contrast(1.05) hue-rotate(8deg) sepia(0.08)";
    case "noir":  return "grayscale(1) contrast(1.15) brightness(1.02)";
    default:      return "none";
  }
}

/** Apply a pastel LUT-style overlay on the destination canvas after drawing the frame. */
export function applyOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, id: FilterId) {
  if (id === "none") return;
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  const grad = ctx.createLinearGradient(0, 0, w, h);
  switch (id) {
    case "soft":
      grad.addColorStop(0, "rgba(255,210,225,0.35)");
      grad.addColorStop(1, "rgba(255,255,255,0.15)");
      break;
    case "blush":
      grad.addColorStop(0, "rgba(255,150,180,0.45)");
      grad.addColorStop(1, "rgba(255,210,180,0.3)");
      break;
    case "dream":
      grad.addColorStop(0, "rgba(220,200,255,0.4)");
      grad.addColorStop(1, "rgba(255,200,230,0.35)");
      break;
    case "lofi":
      grad.addColorStop(0, "rgba(140,110,200,0.35)");
      grad.addColorStop(1, "rgba(80,60,130,0.25)");
      break;
    case "noir":
      grad.addColorStop(0, "rgba(0,0,0,0.25)");
      grad.addColorStop(1, "rgba(0,0,0,0.45)");
      break;
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // subtle vignette
  ctx.save();
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

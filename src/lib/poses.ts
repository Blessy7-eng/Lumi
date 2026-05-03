export type PoseSuggestion = {
  id: string;
  name: string;
  hint: string;
  emoji: string;
};

export const POSES: PoseSuggestion[] = [
  { id: "walking",  name: "Walking",   hint: "Stride past the camera with intention", emoji: "🚶" },
  { id: "sitting",  name: "Sitting",   hint: "Lean back, one hand resting on the knee", emoji: "🪑" },
  { id: "vibrant",  name: "Vibrant",   hint: "Arms up, big energy — give us a twirl",  emoji: "💥" },
  { id: "candid",   name: "Candid",    hint: "Look away, soft smile, hand near face",  emoji: "🌷" },
  { id: "power",    name: "Power",     hint: "Hands on hips, square shoulders",         emoji: "💪" },
  { id: "dreamy",   name: "Dreamy",    hint: "Gaze upward, chin lifted, gentle sway",   emoji: "✨" },
];

export function suggestPose(prev?: string): PoseSuggestion {
  const pool = POSES.filter((p) => p.id !== prev);
  return pool[Math.floor(Math.random() * pool.length)];
}

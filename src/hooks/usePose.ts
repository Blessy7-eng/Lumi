import { useEffect, useRef, useState } from "react";
import {
  FilesetResolver,
  PoseLandmarker,
  type PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";

type Options = {
  videoRef: React.RefObject<HTMLVideoElement>;
  enabled: boolean;
};

/**
 * Loads MediaPipe Pose Landmarker and continuously detects landmarks while enabled.
 * Returns the latest result so a canvas overlay can draw the ghost guide.
 */
export function usePoseLandmarker({ videoRef, enabled }: Options) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const resultRef = useRef<PoseLandmarkerResult | null>(null);
  const [, forceTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm",
        );
        const lm = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        if (cancelled) { lm.close(); return; }
        landmarkerRef.current = lm;
        setReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load pose model");
      }
    })();
    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!enabled || !ready) return;
    let lastTs = 0;
    const loop = () => {
      const v = videoRef.current;
      const lm = landmarkerRef.current;
      if (v && lm && v.readyState >= 2) {
        const ts = performance.now();
        if (ts - lastTs > 60) { // ~16fps detection cadence (cheap)
          try {
            const res = lm.detectForVideo(v, ts);
            resultRef.current = res;
            forceTick((n) => (n + 1) % 1000000);
          } catch { /* ignore frame error */ }
          lastTs = ts;
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [enabled, ready, videoRef]);

  return { ready, error, result: resultRef.current };
}

/** Drawing helper: ghost-guide skeleton on a canvas matching the video size. */
export function drawPoseSkeleton(
  ctx: CanvasRenderingContext2D,
  result: PoseLandmarkerResult | null,
  w: number,
  h: number,
  color = "rgba(255,255,255,0.85)",
) {
  if (!result?.landmarks?.length) return;
  const lms = result.landmarks[0];
  const CONNECTIONS: [number, number][] = [
    [11, 12],[11, 13],[13, 15],[12, 14],[14, 16],
    [11, 23],[12, 24],[23, 24],
    [23, 25],[25, 27],[24, 26],[26, 28],
    [27, 31],[28, 32],
  ];
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(217,68,150,0.55)";
  ctx.shadowBlur = 12;
  for (const [a, b] of CONNECTIONS) {
    const A = lms[a], B = lms[b];
    if (!A || !B) continue;
    ctx.beginPath();
    ctx.moveTo(A.x * w, A.y * h);
    ctx.lineTo(B.x * w, B.y * h);
    ctx.stroke();
  }
  for (const lm of lms) {
    ctx.beginPath();
    ctx.arc(lm.x * w, lm.y * h, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

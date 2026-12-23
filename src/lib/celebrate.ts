import confetti from "canvas-confetti";

export function triggerCelebration() {
  if (typeof window === "undefined") return;
  try {
    confetti({
      particleCount: 48,
      spread: 64,
      startVelocity: 28,
      gravity: 0.9,
      ticks: 140,
      origin: { y: 0.7 },
      colors: ["#6366f1", "#10b981", "#34d399", "#a5b4fc", "#f59e0b"],
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore confetti errors in restricted environments
  }
}

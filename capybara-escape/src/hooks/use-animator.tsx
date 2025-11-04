import { useRef, useEffect } from "react";

type Direction = { dx: number; dy: number };
type Point = { x: number; y: number };

interface ImageSet {
  front: string[];
  back: string[];
  left: string[];
  right: string[];
}

interface UseAnimatorOptions {
  duration?: number;
  frameDuration?: number;
  imageSets: ImageSet;
  onPositionUpdate: (pos: Point) => void;
  onFrameChange: (frame: string) => void;
}

export function useAnimator({
  duration = 200,
  frameDuration = 150,
  imageSets,
  onPositionUpdate,
  onFrameChange,
}: UseAnimatorOptions) {
  const rafRef = useRef<number | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  function getFrames(dir: Direction): string[] {
    if (dir.dy === -1) return imageSets.back;
    if (dir.dy === 1) return imageSets.front;
    if (dir.dx === -1) return imageSets.left;
    if (dir.dx === 1) return imageSets.right;
    return imageSets.front;
  }

  async function animate({
    from,
    direction,
  }: {
    from: Point;
    direction: Direction;
  }) {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const frames = getFrames(direction);
    let frameIndex = 0;

    onFrameChange(frames[0]);
    frameIntervalRef.current = window.setInterval(() => {
      frameIndex = (frameIndex + 1) % frames.length;
      onFrameChange(frames[frameIndex]);
    }, frameDuration);

    const startTime = performance.now();

    await new Promise<void>((resolve) => {
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const x = from.x + direction.dx * t;
        const y = from.y + direction.dy * t;
        onPositionUpdate({ x, y });

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      rafRef.current = requestAnimationFrame(step);
    });

    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }

    onPositionUpdate({
      x: from.x + direction.dx,
      y: from.y + direction.dy,
    });
    onFrameChange(frames[0]);
    isAnimatingRef.current = false;
  }

  function stop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    isAnimatingRef.current = false;
  }

  useEffect(() => stop, []);

  return { animate, stop };
}

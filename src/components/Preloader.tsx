import { useEffect, useState } from 'react';
import { site } from '../content.js';

type PreloaderProps = {
  reducedMotion: boolean;
  onComplete: () => void;
};

export default function Preloader({ reducedMotion, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 360;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, onComplete]);

  if (reducedMotion) return null;

  return (
    <div
      className={`preloader${exiting ? ' is-exiting' : ''}`}
      aria-hidden="true"
    >
      <div className="preloader-inner">
        <span className="preloader-name">{site.name}</span>
        <span className="preloader-count">
          {String(progress).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
}

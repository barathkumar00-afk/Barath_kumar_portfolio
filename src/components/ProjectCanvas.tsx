import { useEffect, useRef } from 'react';

type ProjectCanvasProps = {
  variant: string;
  reducedMotion: boolean;
};

export default function ProjectCanvas({ variant, reducedMotion }: ProjectCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const start = performance.now();

    const draw = (now: number) => {
      const t = reducedMotion ? 0 : (now - start) * 0.001;
      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;
      const hoverBoost = pointerRef.current.active ? 1 : 0.35;

      ctx.fillStyle = '#0b0c0a';
      ctx.fillRect(0, 0, width, height);

      if (variant === 'fire') {
        const cols = 16;
        const rows = 10;
        const cellW = width / (cols + 1);
        const cellH = height / (rows + 1);

        for (let r = 1; r <= rows; r++) {
          for (let c = 1; c <= cols; c++) {
            const x = c * cellW;
            const y = r * cellH;
            const dist = Math.hypot(x - px, y - py);
            const ripple = Math.sin(dist * 0.03 - t * 2.2) * 0.5 + 0.5;
            const heat = Math.max(0, 1 - dist / (width * 0.55)) * hoverBoost;
            const radius = 2 + ripple * 3.5 + heat * 4.5;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle =
              heat > 0.32
                ? `rgba(240, 86, 43, ${0.35 + heat * 0.55})`
                : `rgba(237, 231, 218, ${0.14 + ripple * 0.16})`;
            ctx.fill();
          }
        }
      } else if (variant === 'brain') {
        const nodes: Array<{ x: number; y: number; active: boolean }> = [];
        const count = 26;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + t * 0.12;
          const ring = (i % 3) + 1;
          const rx = width * (0.12 * ring);
          const ry = height * (0.11 * ring);
          const nx = width * 0.5 + Math.cos(angle) * rx + Math.sin(t * 0.8 + i) * 6;
          const ny = height * 0.5 + Math.sin(angle) * ry + Math.cos(t * 0.7 + i) * 6;
          const dist = Math.hypot(nx - px, ny - py);
          nodes.push({ x: nx, y: ny, active: dist < width * 0.28 && pointerRef.current.active });
        }

        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
            if (d < width * 0.22) {
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              const isHot = nodes[i].active || nodes[j].active;
              ctx.strokeStyle = isHot
                ? 'rgba(240, 86, 43, 0.45)'
                : 'rgba(237, 231, 218, 0.12)';
              ctx.lineWidth = isHot ? 1.4 : 1;
              ctx.stroke();
            }
          }
        }

        for (const n of nodes) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.active ? 4.5 : 2.8, 0, Math.PI * 2);
          ctx.fillStyle = n.active ? '#f0562b' : 'rgba(237, 231, 218, 0.65)';
          ctx.fill();
        }
      } else {
        const lanes = 4;
        const laneH = height / (lanes + 1);
        for (let l = 1; l <= lanes; l++) {
          const y = l * laneH;
          ctx.beginPath();
          ctx.moveTo(width * 0.1, y);
          ctx.lineTo(width * 0.9, y);
          ctx.strokeStyle = 'rgba(237, 231, 218, 0.14)';
          ctx.lineWidth = 1;
          ctx.stroke();

          for (let k = 0; k < 5; k++) {
            const progress = ((t * 0.16 + k * 0.2 + l * 0.08) % 1);
            const x = width * 0.1 + progress * (width * 0.8);
            const nearPointer =
              pointerRef.current.active && Math.hypot(x - px, y - py) < 85;
            ctx.fillStyle = nearPointer || k === 0 ? '#f0562b' : '#ede7da';
            ctx.fillRect(x - 10, y - 5, 20, 10);
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [variant, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="project-canvas"
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(rect.width, 1),
          y: (e.clientY - rect.top) / Math.max(rect.height, 1),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0.5, y: 0.5, active: false };
      }}
    />
  );
}

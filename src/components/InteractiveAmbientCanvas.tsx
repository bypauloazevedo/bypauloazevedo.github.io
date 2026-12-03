"use client";

import { useEffect, useRef, useState } from "react";

interface InteractiveAmbientCanvasProps {
  accentHex: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function InteractiveAmbientCanvas({
  accentHex,
}: InteractiveAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [interactive, setInteractive] = useState(false);
  const targetRgbRef = useRef<[number, number, number]>(hexToRgb(accentHex));
  const currentRgbRef = useRef<[number, number, number]>(hexToRgb(accentHex));

  useEffect(() => {
    targetRgbRef.current = hexToRgb(accentHex);
  }, [accentHex]);

  useEffect(() => {
    const input = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setInteractive(input.matches);
    update();
    input.addEventListener("change", update);
    return () => input.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.65,
      y: height * 0.38,
      targetX: width * 0.65,
      targetY: height * 0.38,
      active: false,
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastFrame = -Infinity;

    const draw = (time: number) => {
      rafId = requestAnimationFrame(draw);
      if (time - lastFrame < 1000 / 30) return;
      lastFrame = time;
      // Smoothly interpolate global ambient theme color across the whole page
      const cur = currentRgbRef.current;
      const tgt = targetRgbRef.current;
      cur[0] += (tgt[0] - cur[0]) * 0.06;
      cur[1] += (tgt[1] - cur[1]) * 0.06;
      cur[2] += (tgt[2] - cur[2]) * 0.06;

      const rCol = Math.round(cur[0]);
      const gCol = Math.round(cur[1]);
      const bCol = Math.round(cur[2]);

      const ease = pointer.active ? 0.1 : 0.03;
      if (!pointer.active) {
        pointer.targetX = width * (0.5 + Math.sin(time * 0.00035) * 0.24);
        pointer.targetY = height * (0.42 + Math.cos(time * 0.00028) * 0.18);
      }

      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle full-page persistent ambient atmospheric wash in active project's color
      const pageWash = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        0,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.85
      );
      pageWash.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, 0.11)`);
      pageWash.addColorStop(0.55, `rgba(${rCol}, ${gCol}, ${bCol}, 0.045)`);
      pageWash.addColorStop(1, "rgba(8, 9, 11, 0)");
      ctx.fillStyle = pageWash;
      ctx.fillRect(0, 0, width, height);

      // 2. Interactive cursor spotlight glow synced to active project's color
      const haloRadius = Math.max(width, height) * 0.38;
      const halo = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        haloRadius
      );
      halo.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, 0.16)`);
      halo.addColorStop(0.45, `rgba(${rCol}, ${gCol}, ${bCol}, 0.05)`);
      halo.addColorStop(1, "rgba(8, 9, 11, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // 3. Interactive magnetic architectural dot-field tinted by active project color
      const spacing = width < 768 ? 38 : 34;
      const influenceRadius = width < 768 ? 150 : 210;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let r = 0; r < rows; r++) {
        const baseY = r * spacing;
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing;
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.hypot(dx, dy);

          let drawX = baseX;
          let drawY = baseY;
          let radius = 1;
          let alpha = 0.12;
          let isLit = false;

          if (dist < influenceRadius) {
            const strength = 1 - dist / influenceRadius;
            const easedStrength = strength * strength;

            const push = easedStrength * 10;
            const angle = Math.atan2(dy, dx);
            drawX += Math.cos(angle) * push;
            drawY += Math.sin(angle) * push;

            radius = 1 + easedStrength * 1.9;
            alpha = 0.16 + easedStrength * 0.74;
            isLit = easedStrength > 0.1;
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fillStyle = isLit
            ? `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`
            : `rgba(236, 238, 242, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [interactive]);

  if (!interactive) return <div className="ambient-static" aria-hidden="true" />;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

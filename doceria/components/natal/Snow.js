"use client";
// Neve caindo ao fundo, num canvas leve. Para quando a aba fica oculta
// e não anima para quem pediu menos movimento no sistema.
import { useEffect, useRef } from "react";

export default function Snow({ density = 0.00009 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, flakes = [], raf = 0;

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.5 + 0.25,
      drift: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.5 + 0.25,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(160, Math.round(w * h * density));
      flakes = Array.from({ length: n }, () => make(true));
      draw(0);
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t / 1600 + f.phase) * f.drift * 6, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fbf6ec";
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (t) => {
      for (const f of flakes) {
        f.y += f.vy * (f.r / 1.6);
        if (f.y > h + 10) Object.assign(f, make(false));
      }
      draw(t);
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(tick);
    };

    resize();
    if (!reduce) raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}

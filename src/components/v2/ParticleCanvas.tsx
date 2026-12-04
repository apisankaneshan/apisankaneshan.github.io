"use client";

import { useEffect, useRef } from "react";

const COUNT = 80;
const MIN_SIZE = 1;
const MAX_SIZE = 3;
const SPEED = 0.3;
const LINK_DISTANCE = 120;
const MOUSE_RADIUS = 150;

interface Particle {
  x: number;
  y: number;
  size: number;
  baseSize: number;
  speedX: number;
  speedY: number;
  density: number;
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse: { x: number | null; y: number | null } = { x: null, y: null };
    let particles: Particle[] = [];
    let frameId = 0;

    const spawn = (): Particle => {
      const size = Math.random() * (MAX_SIZE - MIN_SIZE) + MIN_SIZE;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size,
        baseSize: size,
        speedX: (Math.random() - 0.5) * SPEED,
        speedY: (Math.random() - 0.5) * SPEED,
        density: Math.random() * 30 + 1,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const distance = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (distance < LINK_DISTANCE) {
            const opacity = 1 - distance / LINK_DISTANCE;
            ctx.beginPath();
            ctx.strokeStyle = "rgba(255, 255, 255, " + opacity * 0.15 + ")";
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        for (const p of particles) {
          const distance = Math.hypot(mouse.x - p.x, mouse.y - p.y);
          if (distance < MOUSE_RADIUS) {
            const opacity = 1 - distance / MOUSE_RADIUS;
            ctx.beginPath();
            ctx.strokeStyle = "rgba(6, 182, 212, " + opacity * 0.4 + ")";
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    };

    const move = () => {
      for (const p of particles) {
        let near = false;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const distance = Math.hypot(dx, dy);
          if (distance < MOUSE_RADIUS && distance > 0) {
            near = true;
            const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
            p.x -= (dx / distance) * force * p.density * 0.5;
            p.y -= (dy / distance) * force * p.density * 0.5;
            p.size = p.baseSize + force * 2;
          }
        }
        if (!near && p.size > p.baseSize) p.size = Math.max(p.baseSize, p.size - 0.1);

        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      }
    };

    const animate = () => {
      move();
      draw();
      frameId = requestAnimationFrame(animate);
    };

    const resize = () => {
      canvas.width = host.offsetWidth;
      canvas.height = host.offsetHeight;
      const count = window.innerWidth < 768 ? Math.floor(COUNT / 2) : COUNT;
      particles = Array.from({ length: count }, () => spawn());
      if (reduceMotion) draw();
    };

    const track = (clientX: number, clientY: number) => {
      const rect = host.getBoundingClientRect();
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
    };
    const onMove = (e: MouseEvent) => track(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) track(t.clientX, t.clientY);
    };
    const clear = () => {
      mouse.x = null;
      mouse.y = null;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frameId);
      if (!document.hidden) animate();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    if (!reduceMotion) {
      animate();
      host.addEventListener("mousemove", onMove);
      host.addEventListener("mouseleave", clear);
      host.addEventListener("touchmove", onTouch, { passive: true });
      host.addEventListener("touchend", clear);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      host.removeEventListener("mousemove", onMove);
      host.removeEventListener("mouseleave", clear);
      host.removeEventListener("touchmove", onTouch);
      host.removeEventListener("touchend", clear);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="v2-particles" aria-hidden="true" />;
}

"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Star {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  alpha: number;
  phase: number;
}

interface Firefly {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  alpha: number;
  pulseSpeed: number;
  phase: number;
  maxAlpha: number;
}

export default function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    let fireflies: Firefly[] = [];
    const starCount = 150;
    const fireflyCount = 35;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initElements();
    };

    const initElements = () => {
      stars = [];
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5 + 0.5,
          twinkleSpeed: 0.01 + Math.random() * 0.02,
          alpha: Math.random(),
          phase: Math.random() * Math.PI * 2,
        });
      }

      fireflies = [];
      for (let i = 0; i < fireflyCount; i++) {
        fireflies.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 2 + 1,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          alpha: Math.random() * 0.5,
          pulseSpeed: 0.01 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2,
          maxAlpha: 0.3 + Math.random() * 0.5,
        });
      }
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Starfield
      for (let star of stars) {
        star.phase += star.twinkleSpeed;
        star.alpha = (Math.sin(star.phase) + 1) / 2; // oscillates 0 to 1

        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.8})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();

        // Extra twinkle glow on brightest stars
        if (star.alpha > 0.85 && star.size > 1.2) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
          ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.4})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      }

      // Draw Fireflies (Soft drifting green-yellow glowing lights)
      for (let f of fireflies) {
        f.x += f.vx;
        f.y += f.vy;
        f.phase += f.pulseSpeed;
        f.alpha = ((Math.sin(f.phase) + 1) / 2) * f.maxAlpha;

        // Boundaries warp
        if (f.x < 0) f.x = canvas.width;
        if (f.x > canvas.width) f.x = 0;
        if (f.y < 0) f.y = canvas.height;
        if (f.y > canvas.height) f.y = 0;

        // Firefly glow
        ctx.shadowBlur = f.size * 5;
        ctx.shadowColor = "rgba(255, 215, 100, 0.8)"; // Golden warm glow
        ctx.fillStyle = `rgba(255, 220, 120, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();

        // Sparkle aura
        ctx.fillStyle = `rgba(255, 230, 150, ${f.alpha * 0.3})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size * 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0; // reset
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-[#030008]">
      {/* Canvas for stars & fireflies */}
      <canvas ref={canvasRef} className="absolute inset-0 block" />

      {/* Aurora Ambient Lights - Slow shifting radial gradients */}
      <div className="absolute inset-0">
        <motion.div
          animate={{
            x: ["0%", "20%", "-10%", "10%", "0%"],
            y: ["0%", "-10%", "15%", "-5%", "0%"],
            scale: [1, 1.2, 0.9, 1.1, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-1/4 -left-1/4 w-[80vw] h-[80vh] rounded-full bg-gradient-to-br from-primary-pink/10 to-transparent blur-[120px]"
        />
        <motion.div
          animate={{
            x: ["0%", "-15%", "10%", "-20%", "0%"],
            y: ["0%", "15%", "-10%", "10%", "0%"],
            scale: [1, 1.1, 0.95, 1.2, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-1/4 -right-1/4 w-[90vw] h-[90vh] rounded-full bg-gradient-to-tl from-primary-purple/10 to-transparent blur-[130px]"
        />
        <motion.div
          animate={{
            x: ["0%", "10%", "-15%", "5%", "0%"],
            y: ["0%", "10%", "5%", "-15%", "0%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/3 left-1/4 w-[60vw] h-[60vh] rounded-full bg-radial from-rose-gold/5 to-transparent blur-[100px]"
        />
      </div>

      {/* Slow Moving Clouds (Ghibli/Dreamcore style) */}
      <div className="absolute inset-0 opacity-15">
        <motion.div
          animate={{ x: ["-100vw", "100vw"] }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="absolute top-[10%] w-[350px] h-[120px] bg-gradient-to-r from-transparent via-white/20 to-transparent blur-2xl rounded-full"
        />
        <motion.div
          animate={{ x: ["-120vw", "100vw"] }}
          transition={{ duration: 160, repeat: Infinity, ease: "linear", delay: 30 }}
          className="absolute top-[40%] w-[500px] h-[180px] bg-gradient-to-r from-transparent via-white/10 to-transparent blur-3xl rounded-full"
        />
        <motion.div
          animate={{ x: ["-100vw", "120vw"] }}
          transition={{ duration: 140, repeat: Infinity, ease: "linear", delay: 75 }}
          className="absolute top-[75%] w-[400px] h-[150px] bg-gradient-to-r from-transparent via-primary-pink/10 to-transparent blur-3xl rounded-full"
        />
      </div>

      {/* Subtle light rays/glow in the center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,117,151,0.02)_0%,transparent_60%)]" />
    </div>
  );
}

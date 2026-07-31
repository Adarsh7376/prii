"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

interface TimelineEvent {
  id: number;
  side: "left" | "right";
  title: string;
  paragraphs: string[];
  date?: string;
}

export default function Timeline() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Track scroll position of the timeline container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Smooth out the scroll path progress
  const pathLength = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 20,
    restDelta: 0.001,
  });

  // Scale glow intensity based on scroll progress
  const glowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.3, 0.8, 0.3]);

  const events: TimelineEvent[] = [
    {
      id: 1,
      side: "left",
      title: "When I First Met You... ✨",
      date: "The Spark",
      paragraphs: [
        "When I met you for the first time...",
        "I never imagined...",
        "That one day you would become my entire world.",
        "I didn't know I would fall this deeply in love.",
        "Now...",
        "I can't imagine life without you."
      ]
    },
    {
      id: 2,
      side: "right",
      title: "Our Playful Fights & Love... 💖",
      date: "The Bond",
      paragraphs: [
        "You fight with me.",
        "I act naughty.",
        "Sometimes I annoy you.",
        "Sometimes I make mistakes.",
        "But one thing will never change...",
        "You are my Jaan.",
        "And you always will be."
      ]
    }
  ];

  return (
    <div ref={containerRef} className="relative w-full max-w-4xl mx-auto px-4 py-20">
      <div className="relative">
        
        {/* SVG Drawing Line - Linked to Scroll */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[4px] pointer-events-none hidden md:block">
          <svg className="w-full h-full" overflow="visible">
            {/* Background path (faint grey/pink track) */}
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="100%"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Animated drawing path */}
            <motion.line
              x1="0"
              y1="0"
              x2="0"
              y2="100%"
              stroke="url(#timeline-grad)"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength }}
            />
            
            {/* Gradients definitions */}
            <defs>
              <linearGradient id="timeline-grad" x1="0" y1="0" x2="0" y2="100%">
                <stop offset="0%" stopColor="#ff7597" />
                <stop offset="50%" stopColor="#9b5de5" />
                <stop offset="100%" stopColor="#b76e79" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Glow halo that follows the active scrolling position */}
        <motion.div
          style={{ opacity: glowOpacity }}
          className="absolute left-1/2 -translate-x-1/2 top-[5%] bottom-[5%] w-8 bg-gradient-to-b from-primary-pink to-primary-purple blur-md pointer-events-none hidden md:block"
        />

        {/* Timeline Items */}
        <div className="space-y-16 md:space-y-32 relative">
          {events.map((event) => {
            const isLeft = event.side === "left";

            return (
              <div
                key={event.id}
                className={`flex flex-col md:flex-row items-center justify-between w-full relative ${
                  isLeft ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Spacer for desktop layout alignment */}
                <div className="w-full md:w-[45%] hidden md:block" />

                {/* Timeline node/point */}
                <div className="absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#030008] border-2 border-primary-pink flex items-center justify-center z-10 hidden md:flex shadow-[0_0_10px_rgba(255,117,151,0.5)]">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-primary-pink to-primary-purple"
                  />
                </div>

                {/* Card Container */}
                <motion.div
                  initial={{ opacity: 0, x: isLeft ? -40 : 40, y: 20 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  className="w-full md:w-[45%] z-20"
                >
                  <div className="glass-pink rounded-3xl p-6 md:p-8 relative overflow-hidden group hover:glow-box-pink transition-shadow duration-500">
                    {/* Glowing highlight corner */}
                    <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-primary-pink/10 blur-xl group-hover:bg-primary-pink/20 transition-colors" />

                    {/* Date/Concept Badge */}
                    {event.date && (
                      <span className="inline-block px-3 py-1 mb-4 text-[10px] font-bold tracking-widest uppercase rounded-full bg-white/5 border border-white/10 text-primary-pink">
                        {event.date}
                      </span>
                    )}

                    {/* Title */}
                    <h3 className="font-serif text-xl md:text-2xl text-white mb-4 glow-pink font-semibold">
                      {event.title}
                    </h3>

                    {/* Paragraph lines */}
                    <div className="space-y-3">
                      {event.paragraphs.map((p, pidx) => (
                        <p
                          key={pidx}
                          className="text-sm md:text-base text-white/80 leading-relaxed tracking-wide"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

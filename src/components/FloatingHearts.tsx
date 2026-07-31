"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

interface SecretHeart {
  id: number;
  top: string; // percentage or custom positioning
  left: string;
  note: string;
  found: boolean;
}

const secretMessages = [
  "I Miss You ❤️",
  "You Are Beautiful ❤️",
  "You Are My Home ❤️",
  "I Love You Forever ❤️",
  "My heart beats only for you, Priii ❤️",
  "You make me the happiest person alive ❤️",
  "Thank you for being my peace, Jaan ❤️",
  "My safe haven, my sweet girl ❤️",
  "You are my absolute favorite notification ❤️",
  "Love you to the moon and back ❤️",
  "Your smile is my favorite view in the universe ❤️",
  "You make ordinary days feel like a Ghibli fairytale ❤️",
  "Forever is a long time, but I want to spend it all with you ❤️",
  "My entire world is brighter because of you ❤️",
  "You are my sunshine on any cloudy day ❤️",
  "I fall in love with you more and more every single day ❤️",
  "You have my whole heart, always and forever ❤️",
  "Every little thing you do makes me love you more ❤️",
  "You are my dream come true, Priii ❤️",
  "No matter what, I am always right by your side, my Jaan ❤️"
];

// Spaced out coordinates (rough vertical offsets) to distribute them down the entire page height
const heartPositions = [
  { top: "12%", left: "10%" },
  { top: "18%", left: "85%" },
  { top: "25%", left: "5%" },
  { top: "28%", left: "75%" },
  { top: "33%", left: "12%" },
  { top: "38%", left: "88%" },
  { top: "44%", left: "8%" },
  { top: "47%", left: "82%" },
  { top: "52%", left: "15%" },
  { top: "55%", left: "90%" },
  { top: "61%", left: "5%" },
  { top: "64%", left: "80%" },
  { top: "68%", left: "18%" },
  { top: "72%", left: "87%" },
  { top: "77%", left: "10%" },
  { top: "81%", left: "78%" },
  { top: "85%", left: "15%" },
  { top: "89%", left: "92%" },
  { top: "93%", left: "8%" },
  { top: "96%", left: "84%" }
];

export default function FloatingHearts() {
  const [hearts, setHearts] = useState<SecretHeart[]>([]);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [foundCount, setFoundCount] = useState(0);

  useEffect(() => {
    // Initialize the 20 secret hearts scattered across the page
    const initialHearts = heartPositions.map((pos, idx) => ({
      id: idx + 1,
      top: pos.top,
      left: pos.left,
      note: secretMessages[idx],
      found: false,
    }));
    setHearts(initialHearts);
  }, []);

  const handleHeartClick = (id: number, note: string, e: React.MouseEvent) => {
    e.stopPropagation();



    // Trigger a mini heart confetti explosion at mouse click coordinates
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    confetti({
      particleCount: 25,
      spread: 60,
      origin: { x, y },
      colors: ["#ff7597", "#ff0a54", "#ff477e"],
    });

    setHearts((prev) =>
      prev.map((h) => {
        if (h.id === id && !h.found) {
          setFoundCount((prevCount) => prevCount + 1);
          return { ...h, found: true };
        }
        return h;
      })
    );

    setActiveNote(note);

    // Auto dismiss message after 3.5 seconds
    setTimeout(() => {
      setActiveNote((curr) => (curr === note ? null : curr));
    }, 3500);
  };

  return (
    <>
      {/* Hidden Secret Hearts scattered down the document height */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-hidden">
        {hearts.map((h) => (
          <motion.button
            key={h.id}
            onClick={(e) => handleHeartClick(h.id, h.note, e)}
            style={{ top: h.top, left: h.left }}
            className={`absolute pointer-events-auto p-2 cursor-pointer focus:outline-none transition-all duration-300 ${
              h.found ? "opacity-30 scale-90 saturate-50" : "hover:scale-125"
            }`}
            animate={{
              scale: h.found ? 0.9 : [1, 1.15, 1],
              opacity: h.found ? 0.35 : [0.4, 0.8, 0.4],
            }}
            transition={{
              duration: 2 + (h.id % 3),
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Pulsing tiny heart */}
            <span
              className={`block text-lg ${
                h.found ? "text-neutral-500" : "text-rose-500 filter drop-shadow-[0_0_4px_rgba(244,63,94,0.6)]"
              }`}
            >
              ❤️
            </span>
          </motion.button>
        ))}
      </div>

      {/* Floating toast card showing the message */}
      <AnimatePresence>
        {activeNote && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-black/75 backdrop-blur-xl border-2 border-primary-pink/30 px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center gap-1 select-none pointer-events-none"
          >
            <span className="text-[10px] uppercase tracking-widest text-primary-pink/80 font-semibold">
              💌 Secret Message Found ({foundCount}/20) 💌
            </span>
            <p className="font-serif text-lg text-white font-semibold text-center mt-1">
              {activeNote}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

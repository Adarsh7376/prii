"use client";

import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion as motionImport } from "framer-motion";
import { X } from "lucide-react";
import { EB_Garamond } from "next/font/google";

// Load EB Garamond font locally for the serif letter text
const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

interface Petal {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  delay: number;
  duration: number;
  color: string;
}

interface WarmGlowParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

// Paragraph array for sequential reveal
const letterParagraphs = [
  "My Dearest Priii ❤️",
  "my bebu",
  "my love",
  "I don't know how to put into words\nhow much you truly mean to me.",
  "When I met you for the very first time,\nI never imagined that one day you would become the most important person in my life.",
  "You slowly became my happiness,\nmy peace,\nmy safe place,\nand the reason behind so many smiles.",
  "Every call with you,\nevery little conversation,\nevery laugh,\nand even every tiny fight has become one of my favorite memories.",
  "Sometimes we argue.\ngalti karta hu mera bacha lekin uske liye dil se mujhe maaf karna\nmai bas thodaa nadaani kar deta meriii jaaann",
  "Sometimes I annoy you. karta hu pareshaan aapko i know sad ho jaati aap lekin pyaar kitna hai aapse ye mai khud nahi jaanta bas aap saans jitni zarrori ho gai ho",
  "Sometimes I act a little childish.",
  "But one thing will never change...",
  "I love you with all my heart.",
  "Thank you\nfor accepting me,\nfor understanding me,\nfor supporting me,\nand for staying beside me.",
  "You make ordinary days feel magical.",
  "You make my bad days easier.",
  "You make my life beautiful.",
  "You are not just my girlfriend.",
  "You are my best friend.",
  "My comfort.",
  "My favorite person.",
  "My home.",
  "my jaanu",
  "meri malkin",
  "meri dolphin",
  "mera bachaaa",
  "And my forever.",
  "Happy Girlfriend Day,\nMy Beautiful Princess ❤️",
  "I Love You Infinity ♾️"
];

// Helper to play synthesized paper rustling noise
function playPaperRustle() {
  if (typeof window === "undefined") return;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    const ctx = new AudioContextClass();
    const bufferSize = ctx.sampleRate * 0.6; // 0.6 seconds of sound
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;

    // Bandpass filter to extract "paper crinkle" mid-high frequencies
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1600;
    filter.Q.value = 2.5;

    const gainNode = ctx.createGain();
    const now = ctx.currentTime;
    
    // Tactile volume envelope modulation
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.08, now + 0.1);
    gainNode.gain.linearRampToValueAtTime(0.03, now + 0.2);
    gainNode.gain.linearRampToValueAtTime(0.06, now + 0.35);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noiseNode.start();
  } catch (err) {
    console.warn("Audio Context error during paper synth:", err);
  }
}

export default function LoveLetter() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSealBroken, setIsSealBroken] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [visibleParagraphs, setVisibleParagraphs] = useState<number>(0);
  const [drawHeart, setDrawHeart] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const [petals, setPetals] = useState<Petal[]>([]);
  const [particles, setParticles] = useState<WarmGlowParticle[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Generate floating rose petals and glowing warm particles
  useEffect(() => {
    const list: Petal[] = [];
    const colors = [
      "from-rose-400 to-red-600/80",
      "from-pink-400 to-rose-500/80",
      "from-red-500 to-rose-700/70"
    ];
    for (let i = 0; i < 22; i++) {
      list.push({
        id: i,
        x: Math.random() * 90 + 5,
        y: Math.random() * 20 - 15,
        size: Math.random() * 12 + 10,
        rotation: Math.random() * 360,
        delay: Math.random() * 10,
        duration: Math.random() * 8 + 8,
        color: colors[i % colors.length]
      });
    }
    setPetals(list);

    const partList: WarmGlowParticle[] = [];
    for (let i = 0; i < 15; i++) {
      partList.push({
        id: i,
        x: Math.random() * 90 + 5,
        y: Math.random() * 80 + 10,
        size: Math.random() * 4 + 2,
        duration: Math.random() * 6 + 6,
        delay: Math.random() * 5
      });
    }
    setParticles(partList);
  }, []);

  const handleSealClick = () => {
    // Play synthesized paper rustle
    playPaperRustle();
    
    // Lower background volume to 20% while reading
    if (typeof window !== "undefined" && (window as any).setSongVolume) {
      (window as any).setSongVolume(0.20);
    }
    
    setIsSealBroken(true);
    
    // Lift flap and zoom paper
    setTimeout(() => {
      setIsOpen(true);
      // Wait for slide animation to complete before showing paragraphs
      setTimeout(() => {
        setIsWriting(true);
      }, 1000);
    }, 600);
  };

  const handleClose = () => {
    // Play paper rustle when putting back
    playPaperRustle();
    
    // Return background volume to 35% after reading
    if (typeof window !== "undefined" && (window as any).setSongVolume) {
      (window as any).setSongVolume(0.35);
    }
    
    setIsWriting(false);
    setVisibleParagraphs(0);
    setDrawHeart(false);
    setShowSignature(false);
    setIsOpen(false);
    setIsSealBroken(false);
  };

  // Staggered sequential reveals for paragraphs
  useEffect(() => {
    if (!isWriting) return;

    let cancel = false;
    let index = 0;

    const showNext = async () => {
      while (index < letterParagraphs.length) {
        if (cancel) break;
        setVisibleParagraphs(index + 1);

        // Auto-scroll downwards slowly as text grows
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({
            top: scrollContainerRef.current.scrollHeight,
            behavior: "smooth",
          });
        }

        const line = letterParagraphs[index];
        // Comfortable delays: reading speed proportional to characters + base delay
        const delay = Math.max(1600, line.length * 30);
        
        await new Promise((r) => setTimeout(r, delay));
        index++;
      }

      if (!cancel) {
        // Draw heart at the end
        setDrawHeart(true);
        setTimeout(() => {
          if (!cancel) {
            setShowSignature(true);
            // Final scroll down
            setTimeout(() => {
              if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTo({
                  top: scrollContainerRef.current.scrollHeight,
                  behavior: "smooth",
                });
              }
            }, 300);
          }
        }, 1500);
      }
    };

    showNext();

    return () => {
      cancel = true;
    };
  }, [isWriting]);

  return (
    <div className="relative w-full max-w-4xl min-h-[550px] flex items-center justify-center py-12 px-4 select-none">
      
      {/* Blurred Backdrop Screen (Activated when letter is slide out/reading) */}
      <AnimatePresence>
        {isWriting && (
          <motionImport.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Floating Rose Petals & Golden Glow Particles (Background layers) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {petals.map((p) => (
          <motionImport.div
            key={p.id}
            initial={{ y: -50, x: `${p.x}%`, rotate: p.rotation, opacity: 0 }}
            animate={{
              y: ["0vh", "90vh"],
              x: [`${p.x}%`, `${p.x + (Math.random() - 0.5) * 20}%`],
              rotate: [p.rotation, p.rotation + 360],
              opacity: [0, 0.7, 0.7, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "linear",
            }}
            className={`absolute rounded-tr-full rounded-bl-full bg-gradient-to-br ${p.color} shadow-sm`}
            style={{
              width: `${p.size}px`,
              height: `${p.size * 0.75}px`,
            }}
          />
        ))}

        {particles.map((pt) => (
          <motionImport.div
            key={pt.id}
            initial={{ x: `${pt.x}%`, y: `${pt.y + 10}%`, opacity: 0, scale: 0.8 }}
            animate={{
              y: [`${pt.y + 10}%`, `${pt.y - 15}%`],
              opacity: [0, 0.6, 0.6, 0],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: pt.duration,
              delay: pt.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute rounded-full bg-yellow-300/40 blur-[1px] shadow-[0_0_8px_rgba(253,224,71,0.6)]"
            style={{
              width: `${pt.size}px`,
              height: `${pt.size}px`
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!isWriting ? (
          /* =========================================================
              ENVELOPE CLOSED STATE
             ========================================================= */
          <motionImport.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="relative w-80 h-52 bg-rose-50 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-rose-200/50 flex flex-col items-center justify-center cursor-default group z-20"
          >
            {/* Upper Flap */}
            <motionImport.div
              animate={isSealBroken ? { rotateX: 180, zIndex: 10 } : { rotateX: 0, zIndex: 20 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute top-0 inset-x-0 h-28 bg-rose-100 border-b border-rose-200 shadow-sm rounded-t-lg"
              style={{
                originY: 0,
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                transformStyle: "preserve-3d",
              }}
            />

            {/* Side Flaps */}
            <div
              className="absolute inset-0 bg-rose-50 border border-rose-200 rounded-lg pointer-events-none z-10"
              style={{
                clipPath: "polygon(0 100%, 0 0, 50% 50%, 100% 0, 100% 100%)",
              }}
            />

            {/* Invitation label */}
            <div className="absolute bottom-6 text-center text-[10px] text-rose-800/60 uppercase tracking-widest font-serif font-semibold">
              For Priyanshii My Love
            </div>

            {/* Wax Seal Button */}
            {!isSealBroken && (
              <motionImport.button
                onClick={handleSealClick}
                whileHover={{ scale: 1.15, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className="absolute top-[48%] -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-red-600 via-rose-700 to-red-800 shadow-[0_4px_10px_rgba(180,0,0,0.5)] border border-red-500/20 flex items-center justify-center cursor-pointer z-30 group"
              >
                <div className="w-10 h-10 rounded-full border border-dashed border-rose-300/30 flex items-center justify-center text-white text-base">
                  ❤️
                </div>
                <span className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-30 pointer-events-none" />
              </motionImport.button>
            )}

            {/* Inner Paper partially popping out before text layout starts */}
            {isSealBroken && (
              <motionImport.div
                initial={{ y: 0, scale: 0.9 }}
                animate={isOpen ? { y: -80, scale: 0.95 } : { y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
                className="absolute inset-x-4 top-4 bottom-4 bg-[#fdfaf3] border border-amber-100 shadow-inner z-5 rounded flex flex-col p-4"
              >
                <div className="w-full h-1 border-t border-dashed border-rose-800/10 mb-2" />
                <div className="h-2 w-3/4 bg-rose-900/10 rounded mb-1" />
                <div className="h-2 w-1/2 bg-rose-900/10 rounded" />
              </motionImport.div>
            )}
          </motionImport.div>
        ) : (
          /* =========================================================
              REDESIGNED LETTER OPEN READ STATE
             ========================================================= */
          <motionImport.div
            initial={{ scale: 0.92, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 80, damping: 14 }}
            className={`w-full max-w-xl bg-gradient-to-b from-[#fdfcf7] to-[#f9f6ee] border border-[#ebdcb9]/40 rounded-2xl shadow-[0_30px_70px_rgba(0,0,0,0.7)] px-8 py-10 md:p-14 relative z-50 overflow-hidden ${ebGaramond.className}`}
          >
            {/* Subtle Paper Texture Noise Overlay */}
            <div 
              className="absolute inset-0 opacity-[0.015] pointer-events-none"
              style={{
                backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")"
              }}
            />

            {/* Left margin styling (faint romantic double lines) */}
            <div className="absolute left-6 md:left-8 top-0 bottom-0 w-[1px] bg-red-200/50" />
            <div className="absolute left-[26px] md:left-[34px] top-0 bottom-0 w-[1px] bg-red-100/30" />

            {/* Close / Fold Back Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-700 bg-neutral-200/40 hover:bg-neutral-200/80 rounded-full p-2 cursor-pointer transition-all duration-300 z-50 flex items-center justify-center"
              title="Close Letter"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Sequential Paragraph Render Space */}
            <div 
              ref={scrollContainerRef}
              className="pl-6 md:pl-10 h-[420px] overflow-y-auto pr-3 custom-scrollbar space-y-6 select-text text-neutral-800"
            >
              <AnimatePresence>
                {letterParagraphs.slice(0, visibleParagraphs).map((text, idx) => {
                  // Style different segments differently based on hierarchy
                  const isTitle = idx === 0;
                  const isUnderTitle = idx === 1 || idx === 2;
                  
                  return (
                    <motionImport.p
                      key={idx}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`whitespace-pre-line leading-relaxed text-left tracking-wide ${
                        isTitle 
                          ? "text-3xl md:text-4xl font-semibold text-rose-900 border-b border-rose-100/50 pb-2 mb-4 font-serif" 
                          : isUnderTitle
                            ? "text-sm italic font-semibold text-rose-700/60 uppercase tracking-widest -mt-4 mb-2"
                            : "text-base md:text-lg font-medium text-neutral-800"
                      }`}
                    >
                      {text}
                    </motionImport.p>
                  );
                })}
              </AnimatePresence>

              {/* Heart path drawing animation */}
              {drawHeart && (
                <div className="w-full flex justify-center py-6">
                  <svg className="w-10 h-10 text-rose-600/80 filter drop-shadow-sm" viewBox="0 0 24 24" fill="none">
                    <motionImport.path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                    />
                  </svg>
                </div>
              )}

              {/* Signature fades in after heart draws */}
              {showSignature && (
                <motionImport.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.0 }}
                  className="pt-4 text-left border-t border-rose-100/40 flex flex-col gap-1"
                >
                  <p className="text-xs uppercase tracking-widest text-neutral-400 font-semibold italic">
                    Forever Yours,
                  </p>
                  <p className="text-2xl font-bold text-rose-900 font-serif tracking-wider">
                    Adarsh ❤️
                  </p>
                </motionImport.div>
              )}
            </div>

            {/* Bottom-right watermark wax stamp crest */}
            <div className="absolute -bottom-4 -right-4 opacity-[0.03] w-24 h-24 rounded-full bg-red-800 flex items-center justify-center text-7xl select-none pointer-events-none">
              ❤️
            </div>
          </motionImport.div>
        )}
      </AnimatePresence>
    </div>
  );
}

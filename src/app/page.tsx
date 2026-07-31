"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import { Heart, Volume2, Star, Sparkles, ChevronLeft, ChevronRight, Check } from "lucide-react";


// Lazy-loaded or dynamic components to ensure fast initial bundle size
import StarfieldBackground from "@/components/StarfieldBackground";
import AudioSystem from "@/components/AudioSystem";
import CrystalHeart3D from "@/components/CrystalHeart3D";
import LoveLetter from "@/components/LoveLetter";
import MemoryGallery from "@/components/MemoryGallery";
import Timeline from "@/components/Timeline";
import FloatingHearts from "@/components/FloatingHearts";

// Flip Card component for the "Why I Love You" section
interface FlipCardProps {
  title: string;
  icon: string;
  paragraph: string;
}

function FlipCard({ title, icon, paragraph }: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      onClick={() => setIsFlipped(!isFlipped)}
      className="relative w-64 h-80 cursor-pointer perspective-1000 select-none group"
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full h-full duration-500 transform-style-3d relative"
      >
        {/* Card Front */}
        <div className="absolute inset-0 w-full h-full backface-hidden glass-pink rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-lg hover:glow-box-pink transition-all duration-300">
          <span className="text-4xl mb-4 filter drop-shadow-[0_0_8px_rgba(255,117,151,0.5)]">
            {icon}
          </span>
          <h3 className="font-serif text-xl font-bold text-white tracking-wide">
            {title}
          </h3>
          <p className="text-[10px] text-primary-pink/80 uppercase tracking-widest mt-4 font-semibold opacity-60 group-hover:opacity-100 transition-opacity">
            Click to Flip
          </p>
        </div>

        {/* Card Back */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden glass rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-lg border border-primary-pink/20"
          style={{ transform: "rotateY(180deg)" }}
        >
          <span className="text-2xl mb-3">❤️</span>
          <h4 className="font-serif text-lg font-semibold text-primary-pink mb-3">
            {title}
          </h4>
          <p className="text-sm text-white/90 leading-relaxed font-sans px-2">
            {paragraph}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// Main Page Component
export default function Home() {
  const [loaderState, setLoaderState] = useState<"loading" | "ready" | "transitioning" | "entered">("loading");
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [hasOpenedHeart, setHasOpenedHeart] = useState(false);
  const [activeReasonIdx, setActiveReasonIdx] = useState(0);

  // Proposal modal state
  const [showProposal, setShowProposal] = useState(false);
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [noBtnPos, setNoBtnPos] = useState({ x: 0, y: 0 });

  const reasonsRef = useRef<HTMLDivElement | null>(null);

  // Typewriter text state for Hero
  const [typewriterText, setTypewriterText] = useState("");
  const nameToType = "PRIYANSHII ❤️";

  useEffect(() => {
    // Phase 1: Show "Loading My Heart..."
    const t1 = setTimeout(() => {
      setLoaderState("ready");
    }, 3000);

    return () => clearTimeout(t1);
  }, []);

  // Smooth scroll initialization via Lenis
  useEffect(() => {
    if (loaderState !== "entered") return;
    const LenisClass = require("lenis").default;
    const lenis = new LenisClass();

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [loaderState]);



  // Handle enter click (Loader -> Hero transition)
  const handleEnterClick = () => {
    setLoaderState("transitioning");
    setIsPlayingMusic(true);

    setTimeout(() => {
      setLoaderState("entered");
      // Trigger typewriter typing effect for Priyanshii's name
      let i = 0;
      const type = setInterval(() => {
        const char = nameToType.charAt(i);
        setTypewriterText((prev) => prev + char);
        i++;
        if (i >= nameToType.length) {
          clearInterval(type);
        }
      }, 150);
    }, 1200);
  };

  // Open My Heart Hero Button Click
  const handleOpenMyHeart = () => {
    setHasOpenedHeart(true);

    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#ff7597", "#9b5de5", "#ffffff", "#b76e79"],
    });

    // Scroll smoothly to the 3D heart section
    setTimeout(() => {
      const target = document.getElementById("3d-heart-section");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }, 800);
  };

  // Proposal No Button Hover Escape behavior
  const handleNoBtnHover = () => {
    const maxX = window.innerWidth > 600 ? 150 : 80;
    const maxY = 80;
    const randomX = (Math.random() - 0.5) * maxX * 2;
    const randomY = (Math.random() - 0.5) * maxY * 2;
    setNoBtnPos({ x: randomX, y: randomY });
  };

  // Proposal Accept YES
  const handleAcceptProposal = () => {
    setProposalAccepted(true);
    
    // Raise background volume to 45% for the final surprise
    if (typeof window !== "undefined" && (window as any).setSongVolume) {
      (window as any).setSongVolume(0.45);
    }

    // Launch continuous celebration fireworks
    const duration = 8 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, animate a bit higher than random
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
  };

  // 100 Reasons Data
  const loveReasons = [
    "Because your smile instantly heals all my stress and worries.",
    "Because your voice has a magical way of calming my chaotic thoughts.",
    "Because hugging you feels like coming home after a long storm.",
    "Because you understand me even when I cannot find the words to explain.",
    "Because you never gave up on us, even when things got hard.",
    "Because of the adorable sleepy face you make in the morning.",
    "Because you make me feel like the luckiest person in the entire universe.",
    "Because you are my best friend, my lover, and my biggest cheerleader.",
    "Because you notice the smallest details about me and care so deeply.",
    "Because your kindness makes the world a warmer, softer place.",
    "Because you fight for me, and you fight with me just to make up sweeter.",
    "Because you look absolutely breathtaking in everything you wear.",
    "Because your laughter is my favorite music and I want to play it on loop.",
    "Because you have the biggest, most compassionate heart I've ever known.",
    "Because every phone call with you is the absolute best part of my day.",
    "Because you make ordinary, simple days feel like a romantic movie.",
    "Because you love me with all my flaws, making me want to be better.",
    "Because you are my safe place, my comfort zone, and my sanctuary.",
    "Because you look so cute when you are annoyed or pout at me.",
    "Because you are my Jaan, my soulmate, and my infinity. ❤️"
  ];

  const handlePrevReason = () => {
    setActiveReasonIdx((prev) => (prev === 0 ? loveReasons.length - 1 : prev - 1));
  };

  const handleNextReason = () => {
    setActiveReasonIdx((prev) => (prev === loveReasons.length - 1 ? 0 : prev + 1));
  };

  // Promise section data
  const promisesList = [
    { title: "To Respect You", desc: "I promise to cherish your opinions, support your boundaries, and admire the beautiful person you are." },
    { title: "To Listen To You", desc: "I promise to hear you out, whether you want to share your biggest victories or complain about tiny annoyances." },
    { title: "To Support You", desc: "I promise to stand by your dreams, defend your ambitions, and catch you if you ever stumble." },
    { title: "To Make You Smile", desc: "I promise to play the fool, make silly jokes, and do whatever it takes to hear your laughter." },
    { title: "To Stay Together", desc: "I promise to choose you, day after day, through every sunny season and stormy trial." },
    { title: "To Love You Forever", desc: "I promise to hold your heart safely in mine, growing our love with every single breath I take." }
  ];

  // Flip cards data
  const flipCardsList = [
    { title: "Your Smile", icon: "✨", paragraph: "Your smile is my daily dose of happiness. It has this magical ability to wipe away all my stress and light up my darkest days instantly." },
    { title: "Your Eyes", icon: "👁️", paragraph: "I see my entire universe in your eyes. They speak a language of warmth, depth, and love that my soul instantly understands." },
    { title: "Your Cute Anger", icon: "😤", paragraph: "Even when you get angry, you look so adorable. Those cute little pouts and mock fights make me fall in love with you all over again." },
    { title: "Your Voice", icon: "🗣️", paragraph: "Your voice is my favorite sound. Whether it's a long phone call or a quick voice note, it brings an instant sense of peace to my chaotic day." },
    { title: "Your Laugh", icon: "😆", paragraph: "Your laugh is like music to my ears. Hearing you laugh freely is the most rewarding feeling, and I promise to keep making you laugh forever." },
    { title: "Your Kindness", icon: "🌸", paragraph: "The way you care for people, your gentle soul, and your warm heart inspire me every day. You make the world a gentler, more beautiful place." },
    { title: "Your Care", icon: "🛡️", paragraph: "You look out for me in ways I don't even notice. Your care is my shield, and your love is my greatest strength." },
    { title: "Everything", icon: "♾️", paragraph: "From your little quirks to your biggest dreams, I love every single piece of you. You are my perfect puzzle, my forever home." }
  ];

  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      
      {/* Background Starfield and Aurora elements */}
      <StarfieldBackground />

      {/* Floating Vinyl Music Controls Widget */}
      <AudioSystem isPlaying={isPlayingMusic} setIsPlaying={setIsPlayingMusic} />

      {/* Hidden Secret Message Hearts layer (Only shows if loader completed) */}
      {loaderState === "entered" && <FloatingHearts />}

      {/* Loader Overlays */}
      <AnimatePresence>
        {loaderState !== "entered" && (
          <motion.div
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-[100] bg-[#030008] flex flex-col items-center justify-center select-none"
          >
            {/* Pulsing realistic heart SVG glow */}
            <motion.div
              animate={{
                scale: loaderState === "ready" ? [1, 1.15, 1, 1.15, 1] : [1, 1.06, 1],
                filter: ["drop-shadow(0 0 15px rgba(255, 117, 151, 0.4))", "drop-shadow(0 0 35px rgba(255, 117, 151, 0.8))", "drop-shadow(0 0 15px rgba(255, 117, 151, 0.4))"]
              }}
              transition={{
                duration: loaderState === "ready" ? 1.4 : 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="relative w-44 h-44 flex items-center justify-center"
            >
              <Heart className="w-28 h-28 text-primary-pink fill-current" />
              {/* Ripple aura rings */}
              <span className="absolute inset-0 rounded-full border border-primary-pink/30 animate-ping" />
              <span className="absolute inset-4 rounded-full border border-primary-pink/20 animate-ping delay-300" />
            </motion.div>

            {/* Fading states text */}
            <h2 className="font-serif text-xl md:text-2xl mt-8 tracking-wider text-white font-medium glow-pink">
              {loaderState === "loading" ? "Loading My Heart..." : "My Heart is Ready..."}
            </h2>

            {/* Enter Button */}
            <AnimatePresence>
              {loaderState === "ready" && (
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={handleEnterClick}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-8 px-6 py-3 rounded-full bg-gradient-to-r from-primary-pink to-primary-purple text-white text-sm font-bold tracking-widest uppercase shadow-[0_0_20px_rgba(255,117,151,0.5)] border border-white/10 cursor-pointer flex items-center gap-2 group hover:glow-box-pink transition-all"
                >
                  Enter Priii's Universe <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Experience Layout (revealed when loader finishes) */}
      {loaderState === "entered" && (
        <main className="w-full flex flex-col items-center">
          
          {/* =========================================================
              HERO SECTION
             ========================================================= */}
          <section className="min-h-screen w-full flex flex-col items-center justify-center relative text-center pt-24 px-4 overflow-hidden">
            
            {/* Couple Silhouette sitting together SVG */}
            <div className="absolute bottom-0 inset-x-0 w-full flex justify-center pointer-events-none select-none z-10 opacity-70">
              <svg
                viewBox="0 0 1000 400"
                className="w-full max-w-4xl h-auto"
                style={{ filter: "drop-shadow(0 0 15px rgba(255, 117, 151, 0.15))" }}
              >
                {/* Rolling hill */}
                <path d="M0,400 Q500,280 1000,400 L1000,400 L0,400 Z" fill="#090314" />
                
                {/* Silhouette Couple (bench/grass silhouette) */}
                <g transform="translate(450, 240) scale(0.6)">
                  {/* Grass tuft background */}
                  <path d="M-50,110 L150,110 L150,150 L-50,150 Z" fill="#090314" />
                  
                  {/* Bench */}
                  <rect x="-10" y="70" width="120" height="8" rx="2" fill="#040108" />
                  <line x1="10" y1="78" x2="10" y2="110" stroke="#040108" strokeWidth="8" />
                  <line x1="90" y1="78" x2="90" y2="110" stroke="#040108" strokeWidth="8" />
                  
                  {/* Couple (Left boy, Right girl leaning) */}
                  {/* Boy */}
                  <path d="M15,70 C15,50 20,40 30,40 C40,40 45,50 45,70" fill="#030008" />
                  <circle cx="30" cy="30" r="10" fill="#030008" />
                  {/* Girl leaning head on boy's shoulder */}
                  <path d="M48,70 C48,55 58,45 68,45 C78,45 80,55 80,70" fill="#030008" />
                  <circle cx="59" cy="34" r="9" fill="#030008" />
                </g>
              </svg>
            </div>

            {/* Glowing Moon */}
            <div className="absolute top-[15%] right-[10%] md:right-[20%] w-24 h-24 rounded-full bg-yellow-50/10 blur-[1px] shadow-[0_0_40px_rgba(255,255,230,0.4),inset_0_0_20px_rgba(255,255,230,0.8)] pointer-events-none select-none z-0" />

            {/* Text and interaction controls */}
            <div className="relative z-20 max-w-3xl flex flex-col items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="flex items-center gap-1 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full mb-6"
              >
                <Heart className="w-3.5 h-3.5 text-primary-pink fill-current animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-primary-pink">
                  Our Magical Universe
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="font-serif text-4xl md:text-7xl font-black tracking-tight text-white mb-6"
              >
                Happy Girlfriend Day <span className="text-primary-pink glow-pink">❤️</span>
              </motion.h1>

              {/* Subtitle typewriter and name */}
              <div className="min-h-[70px] md:min-h-[90px] flex flex-col items-center justify-center">
                <p className="text-sm md:text-lg text-white/70 tracking-widest uppercase font-medium">
                  To The Most Beautiful Girl In My Entire Universe
                </p>
                <h2 className="font-serif text-3xl md:text-5xl font-black text-primary-pink glow-pink tracking-wide mt-2 h-14">
                  {typewriterText}
                  <span className="inline-block w-1.5 h-8 bg-primary-pink/80 ml-1 animate-pulse" />
                </h2>
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="text-xs md:text-sm text-white/50 tracking-wider max-w-md leading-relaxed mt-4"
              >
                Every heartbeat of mine whispers only one name... <span className="text-primary-pink font-semibold">PRIYANSHII ❤️</span>
              </motion.p>

              {/* Glowing Button to Open Heart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8 }}
                className="mt-8"
              >
                <button
                  onClick={handleOpenMyHeart}
                  className="px-8 py-4 rounded-full bg-gradient-to-r from-primary-pink via-rose-500 to-primary-purple text-white font-bold tracking-widest uppercase shadow-[0_0_30px_rgba(255,117,151,0.6)] border border-white/10 cursor-pointer flex items-center gap-3 hover:glow-box-pink transition-all hover:scale-105 active:scale-95 duration-300"
                >
                  ❤️ Open My Heart ❤️
                </button>
              </motion.div>
            </div>
          </section>

          {/* =========================================================
              3D HEART SECTION
             ========================================================= */}
          <section id="3d-heart-section" className="w-full py-24 flex flex-col items-center justify-center bg-black/20 backdrop-blur-3xl border-y border-white/5 relative">
            <div className="max-w-xl text-center px-4 mb-8">
              <h2 className="font-serif text-3xl md:text-5xl font-bold text-white glow-pink mb-4">
                The Beating Crystal Core
              </h2>
              <p className="text-sm text-white/60 leading-relaxed max-w-sm mx-auto">
                My heart beats in perfect synchronization with you. Put on your headphones, listen to the thump, and interact with the crystal ruby core.
              </p>
            </div>

            {/* Three.js R3F Beating Glass Heart Component */}
            <div className="w-full max-w-2xl">
              <CrystalHeart3D isMusicPlaying={isPlayingMusic} />
            </div>
          </section>

          {/* =========================================================
              WHY I LOVE YOU (Flip Cards)
             ========================================================= */}
          <section className="w-full py-28 px-4 flex flex-col items-center">
            <div className="max-w-2xl text-center mb-16">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                My Confession
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                Why I Love You
              </h2>
              <p className="text-sm text-white/60">
                A thousand pages would not be enough, but here are the little things that make my world spin. Click on each card to flip and read.
              </p>
            </div>

            {/* Grid layout of 8 flip cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl w-full justify-items-center">
              {flipCardsList.map((card, idx) => (
                <FlipCard
                  key={idx}
                  title={card.title}
                  icon={card.icon}
                  paragraph={card.paragraph}
                />
              ))}
            </div>
          </section>

          {/* =========================================================
              OUR MEMORIES (Polaroid drag/expand gallery)
             ========================================================= */}
          <section className="w-full py-28 bg-black/10 border-y border-white/5 overflow-hidden">
            <div className="max-w-2xl text-center mx-auto px-4 mb-8">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Visual Scrapbook
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                Our Memories
              </h2>
              <p className="text-sm text-white/60">
                Moments captured in time. Draggable Polaroid prints scattered across our digital desk. Click to zoom and read my captions.
              </p>
            </div>

            <MemoryGallery />
          </section>

          {/* =========================================================
              WHEN I FIRST MET YOU (Scroll Timeline)
             ========================================================= */}
          <section className="w-full py-28">
            <div className="max-w-2xl text-center mx-auto px-4 mb-16">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Chronicles of Us
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                How We Met
              </h2>
              <p className="text-sm text-white/60">
                A short journey through the milestones that brought us closer. Scroll down to see our connection grow.
              </p>
            </div>

            <Timeline />
          </section>

          {/* =========================================================
              LOVE LETTER (Wax-seal Envelope)
             ========================================================= */}
          <section className="w-full py-28 bg-black/20 border-y border-white/5 flex flex-col items-center">
            <div className="max-w-2xl text-center px-4 mb-16">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Words From The Soul
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                My Sealed Letter
              </h2>
              <p className="text-sm text-white/60">
                Click on the golden heart wax seal to break it, slide out the letter, and read my deepest confession of love for you.
              </p>
            </div>

            <LoveLetter />
          </section>

          {/* =========================================================
              100 REASONS CAROUSEL
             ========================================================= */}
          <section ref={reasonsRef} className="w-full py-28 px-4 flex flex-col items-center">
            <div className="max-w-2xl text-center mb-16">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Infinite Whispers
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                20 Reasons I Love You
              </h2>
              <p className="text-sm text-white/60">
                A selection of small promises and reasons why you are the best thing that ever happened to me.
              </p>
            </div>

            {/* Carousel Widget */}
            <div className="w-full max-w-xl glass-pink rounded-3xl p-8 md:p-12 relative shadow-xl border border-primary-pink/15 hover:glow-box-pink transition-all duration-300">
              <div className="flex flex-col items-center min-h-[160px] justify-center text-center">
                <span className="text-[10px] tracking-widest text-primary-pink font-bold uppercase mb-4">
                  Reason #{activeReasonIdx + 1}
                </span>
                
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeReasonIdx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="font-serif text-xl md:text-2xl text-white leading-relaxed tracking-wide font-medium italic"
                  >
                    "{loveReasons[activeReasonIdx]}"
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Navigation arrows */}
              <div className="flex justify-between items-center mt-8">
                <button
                  onClick={handlePrevReason}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 hover:text-primary-pink transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                <span className="text-xs text-white/40 font-semibold uppercase tracking-wider">
                  {activeReasonIdx + 1} / {loveReasons.length}
                </span>

                <button
                  onClick={handleNextReason}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 hover:text-primary-pink transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </section>

          {/* =========================================================
              PROMISE SECTION
             ========================================================= */}
          <section className="w-full py-28 px-4 flex flex-col items-center bg-black/10 border-y border-white/5">
            <div className="max-w-2xl text-center mb-16">
              <span className="text-xs uppercase font-bold tracking-widest text-primary-pink bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Vows of Love
              </span>
              <h2 className="font-serif text-4xl md:text-6xl font-black text-white glow-pink mt-4 mb-4">
                My Promises To You
              </h2>
              <p className="text-sm text-white/60">
                Hover over the cards to reveal the sacred vows I make to you, today and for all my tomorrows.
              </p>
            </div>

            {/* Grid list of promises */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl w-full">
              {promisesList.map((p, idx) => (
                <div
                  key={idx}
                  className="group relative bg-white/3 backdrop-blur-md border border-white/5 rounded-2xl p-6 overflow-hidden transition-all hover:bg-gradient-to-br hover:from-primary-pink/15 hover:to-primary-purple/10 hover:border-primary-pink/30 hover:shadow-[0_0_20px_rgba(255,117,151,0.15)] flex flex-col gap-3 min-h-[140px]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary-pink/10 flex items-center justify-center text-primary-pink group-hover:bg-primary-pink/20 transition-colors">
                      <Check className="w-4 h-4" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-white group-hover:text-primary-pink transition-colors">
                      {p.title}
                    </h3>
                  </div>
                  <p className="text-xs text-white/60 leading-relaxed group-hover:text-white/80 transition-colors">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* =========================================================
              HEARTBEAT SECTION (ECG Line)
             ========================================================= */}
          <section className="w-full py-32 bg-black flex flex-col items-center justify-center relative overflow-hidden">
            {/* Soft beating neon glow filter in background */}
            <motion.div
              animate={{
                opacity: [0.1, 0.25, 0.1, 0.25, 0.1],
              }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,117,151,0.1)_0%,transparent_60%)] pointer-events-none"
            />

            {/* Glowing beating ECG line path */}
            <div className="w-full max-w-2xl h-44 pointer-events-none relative z-10 px-4">
              <svg className="w-full h-full" viewBox="0 0 500 150" fill="none" overflow="visible">
                <path
                  d="M0,75 L150,75 L160,50 L170,105 L180,10 L190,135 L200,60 L210,85 L220,75 L370,75 L380,50 L390,105 L400,10 L410,135 L420,60 L430,85 L440,75 L500,75"
                  stroke="rgba(255, 117, 151, 0.1)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                
                {/* Glowing trace line animating */}
                <motion.path
                  d="M0,75 L150,75 L160,50 L170,105 L180,10 L190,135 L200,60 L210,85 L220,75 L370,75 L380,50 L390,105 L400,10 L410,135 L420,60 L430,85 L440,75 L500,75"
                  stroke="#ff7597"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 8px rgba(255, 117, 151, 0.8))" }}
                  animate={{
                    strokeDasharray: ["600 600", "600 600"],
                    strokeDashoffset: [600, -600],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
              </svg>
            </div>

            {/* Beating Heart center */}
            <motion.div
              animate={{ scale: [1, 1.2, 1, 1.2, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="mt-6 w-14 h-14 rounded-full bg-gradient-to-r from-primary-pink to-primary-purple flex items-center justify-center shadow-[0_0_20px_rgba(255,117,151,0.6)] relative z-20"
            >
              <Heart className="w-6 h-6 text-white fill-current" />
            </motion.div>

            {/* Texts fading sequentially */}
            <div className="text-center mt-8 px-4 relative z-20 space-y-2">
              <h3 className="font-serif text-2xl md:text-3xl text-white font-bold glow-pink">
                My Heart Beats Only For You.
              </h3>
              <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mt-2">
                My Every Heartbeat Says... <span className="text-primary-pink font-bold">Priyanshii ❤️</span>
              </p>
            </div>
          </section>

          {/* =========================================================
              FINAL SURPRISE (Proposal Popups)
             ========================================================= */}
          <section className="w-full py-32 flex flex-col items-center justify-center bg-[#05010e]/70 border-t border-white/5 relative z-20">
            {!showProposal ? (
              // Initial button triggers Proposal Modal
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-center px-4"
              >
                <h3 className="font-serif text-2xl md:text-3xl text-white/90 font-medium mb-6 italic">
                  I have one final question for you...
                </h3>
                <button
                  onClick={() => {
                    setShowProposal(true);
                  }}
                  className="px-10 py-5 rounded-full bg-gradient-to-r from-primary-pink via-red-500 to-primary-purple text-white font-black text-lg tracking-widest uppercase shadow-[0_0_35px_rgba(255,117,151,0.7)] border border-white/10 cursor-pointer flex items-center gap-3 hover:glow-box-pink hover:scale-105 transition-all"
                >
                  One Last Thing ❤️
                </button>
              </motion.div>
            ) : !proposalAccepted ? (
              // Interactive Proposal popup modal
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-pink rounded-3xl p-8 md:p-12 text-center max-w-md w-full mx-4 shadow-2xl border border-primary-pink/30 flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary-pink/10 flex items-center justify-center text-primary-pink mb-6 animate-bounce">
                  <Heart className="w-8 h-8 fill-current" />
                </div>
                <h3 className="font-serif text-3xl text-white font-black glow-pink mb-4">
                  Will You Stay With Me Forever?
                </h3>
                <p className="text-xs text-white/60 leading-relaxed mb-8">
                  Through all the seasons, the laughs, the silly squabbles, and the beautiful sunrises. Will you hold my hand forever, Priii?
                </p>

                {/* Proposal Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center relative min-h-[120px] sm:min-h-[50px] items-center">
                  
                  {/* YES button */}
                  <motion.button
                    onClick={handleAcceptProposal}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-primary-pink to-rose-500 text-white font-bold tracking-widest uppercase shadow-lg shadow-rose-500/30 cursor-pointer z-30 flex items-center gap-2"
                  >
                    YES ❤️
                  </motion.button>
                  
                  {/* ABSOLUTELY button */}
                  <motion.button
                    onClick={handleAcceptProposal}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-primary-purple to-pink-500 text-white font-bold tracking-widest uppercase shadow-lg shadow-primary-purple/30 cursor-pointer z-30 flex items-center gap-2"
                  >
                    ABSOLUTELY ❤️
                  </motion.button>

                  {/* NO escaping button */}
                  <motion.button
                    onMouseEnter={handleNoBtnHover}
                    onClick={handleNoBtnHover}
                    animate={{ x: noBtnPos.x, y: noBtnPos.y }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="px-6 py-2.5 rounded-full bg-neutral-800 text-neutral-400 hover:text-neutral-200 border border-neutral-700 text-xs font-semibold uppercase tracking-wider absolute cursor-pointer sm:relative"
                  >
                    No
                  </motion.button>

                </div>
              </motion.div>
            ) : (
              // Proposal Accepted Celebration Layout
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center px-4 max-w-2xl flex flex-col items-center"
              >
                {/* Floating Heart Ring */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-24 h-24 rounded-full bg-gradient-to-r from-primary-pink to-primary-purple flex items-center justify-center shadow-[0_0_30px_rgba(255,117,151,0.8)] mb-8"
                >
                  <Heart className="w-12 h-12 text-white fill-current" />
                </motion.div>

                {/* Celebratory Typography */}
                <motion.h1
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="font-serif text-5xl md:text-8xl font-black text-white glow-pink mb-4"
                >
                  I LOVE YOU PRIII <span className="text-primary-pink font-semibold">❤️</span>
                </motion.h1>

                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-xl md:text-3xl text-primary-pink tracking-widest font-serif font-semibold mb-6 uppercase"
                >
                  Happy Girlfriend Day My Princess
                </motion.h2>

                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="text-sm md:text-lg text-white/70 tracking-widest font-semibold uppercase"
                >
                  Forever Yours,
                </motion.p>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="font-cursive text-5xl md:text-6xl text-primary-pink glow-pink tracking-wide mt-2"
                >
                  Adarsh ❤️
                </motion.p>

                {/* Repeat Button in case she wants to see fireworks again */}
                <button
                  onClick={handleAcceptProposal}
                  className="mt-12 px-6 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-white/50 hover:text-white uppercase tracking-widest font-bold cursor-pointer"
                >
                  ✦ Trigger Fireworks ✦
                </button>
              </motion.div>
            )}
          </section>

          {/* Footer details */}
          <footer className="w-full py-8 text-center bg-black/40 border-t border-white/5 z-20">
            <p className="text-[10px] text-white/30 tracking-widest uppercase font-semibold">
              Made with absolute love by Adarsh for Priyanshii ✦ Girlfriend Day 2026
            </p>
          </footer>
          
        </main>
      )}
    </div>
  );
}

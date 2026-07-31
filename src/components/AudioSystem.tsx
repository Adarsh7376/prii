"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Heart } from "lucide-react";
import Image from "next/image";

interface AudioSystemProps {
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export default function AudioSystem({ isPlaying, setIsPlaying }: AudioSystemProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.35); // Default 35%
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showAutoplayOverlay, setShowAutoplayOverlay] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<any>(null);

  // Time formatter (e.g. 132 -> 2:12)
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Helper to fade volume smoothly to a target value over a duration
  const fadeVolume = (targetVolume: number, durationMs: number = 2000) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    
    // Clear previous fades
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    const steps = 40;
    const stepTime = durationMs / steps;
    const startVolume = audio.volume;
    const volumeDiff = targetVolume - startVolume;
    let currentStep = 0;

    fadeIntervalRef.current = setInterval(() => {
      currentStep++;
      const ratio = currentStep / steps;
      const nextVol = startVolume + volumeDiff * ratio;
      
      // Safety bounds
      audio.volume = Math.max(0, Math.min(1, nextVol));

      if (currentStep >= steps) {
        clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
    }, stepTime);
  };

  // Expose global volume trigger for envelope and proposal endings
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).setSongVolume = (targetVol: number) => {
        setVolume(targetVol);
        if (audioRef.current && !isMuted) {
          fadeVolume(targetVol, 2000);
        }
      };
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).setSongVolume;
      }
    };
  }, [isMuted]);

  // Audio setup and autoplay check on mount
  useEffect(() => {
    const audio = new Audio("/music/tum-hi-ho.mp3");
    audio.loop = true;
    audio.volume = 0; // Start at 0 for smooth fade in
    audioRef.current = audio;

    // Listeners
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);

    // Try autoplay
    const attemptPlay = () => {
      audio.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Autoplay blocked by browser policy
          setShowAutoplayOverlay(true);
        });
    };

    // Tiny timeout to let UI mount
    const timer = setTimeout(attemptPlay, 200);

    return () => {
      clearTimeout(timer);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.pause();
    };
  }, []);

  // React to changes in parent isPlaying state
  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    if (isPlaying) {
      if (audio.paused) {
        audio.play().then(() => {
          fadeVolume(isMuted ? 0 : volume, 2000);
        });
      } else {
        fadeVolume(isMuted ? 0 : volume, 2000);
      }
    } else {
      if (!audio.paused) {
        fadeVolume(0, 1000);
        const pauseTimer = setTimeout(() => {
          audio.pause();
        }, 1000);
        return () => clearTimeout(pauseTimer);
      }
    }
  }, [isPlaying]);

  const handleOverlayClick = () => {
    setShowAutoplayOverlay(false);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    if (isMuted) {
      audio.muted = false;
      setIsMuted(false);
      fadeVolume(volume, 1000);
    } else {
      fadeVolume(0, 1000);
      setTimeout(() => {
        audio.muted = true;
        setIsMuted(true);
      }, 1000);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const seekTime = parseFloat(e.target.value);
    audioRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = parseFloat(e.target.value);
    setVolume(nextVolume);
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
      audioRef.current.volume = nextVolume;
    }
  };

  return (
    <>
      {/* Autoplay Fallback Beautiful Overlay */}
      <AnimatePresence>
        {showAutoplayOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
            className="fixed inset-0 z-[200] bg-black/85 flex flex-col items-center justify-center cursor-pointer select-none"
          >
            {/* Blurred Galaxy background effect */}
            <div className="absolute inset-0 bg-radial from-primary-pink/10 to-transparent blur-[120px] pointer-events-none" />

            <div className="relative flex flex-col items-center max-w-sm px-6 text-center gap-6">
              {/* Beating Glowing Crystal Heart representation */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1, 1.15, 1],
                  filter: ["drop-shadow(0 0 15px rgba(255,117,151,0.5))", "drop-shadow(0 0 35px rgba(255,117,151,0.9))", "drop-shadow(0 0 15px rgba(255,117,151,0.5))"]
                }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="w-24 h-24 rounded-full bg-gradient-to-r from-primary-pink to-primary-purple flex items-center justify-center shadow-xl"
              >
                <Heart className="w-12 h-12 text-white fill-current" />
              </motion.div>

              <h2 className="font-serif text-2xl text-white font-bold glow-pink leading-normal">
                Priyanshii & Adarsh
              </h2>
              <p className="text-sm text-white/70 leading-relaxed font-sans">
                Tap anywhere to begin our love story... ❤️
              </p>
              
              <span className="text-[10px] uppercase tracking-widest text-primary-pink/70 font-semibold animate-pulse mt-4">
                ✦ Click to Open Music ✦
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Apple Music Inspired Player (Top Right Corner) */}
      <div className="fixed top-6 right-6 z-50 flex flex-col items-end pointer-events-none">
        <div className="pointer-events-auto w-[290px] glass-dark rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/15 flex flex-col gap-3">
          
          {/* Cover, Title, Play controls row */}
          <div className="flex items-center gap-3">
            {/* Rotating Album Cover */}
            <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
              <Image
                src="/music/album_cover.png"
                alt="Tum Hi Ho"
                fill
                sizes="48px"
                className={`object-cover ${isPlaying ? "animate-[spin_8s_linear_infinite]" : ""}`}
              />
            </div>

            {/* Song Meta info */}
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <h4 className="text-xs font-semibold text-white truncate font-sans">
                Tum Hi Ho
              </h4>
              <p className="text-[10px] text-white/50 truncate font-sans">
                Arijit Singh
              </p>
            </div>

            {/* Simulated jumping Equalizer bars */}
            <div className="flex items-end gap-[2px] h-4 px-1">
              {[1, 2, 3, 4, 5].map((bar) => (
                <motion.div
                  key={bar}
                  animate={
                    isPlaying && !isMuted
                      ? { height: [4, 16, 6, 14, 4] }
                      : { height: 4 }
                  }
                  transition={{
                    duration: 0.8 + bar * 0.1,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-[2px] bg-primary-pink rounded-full"
                />
              ))}
            </div>

            {/* Play/Pause Button */}
            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-primary-pink hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer transition-colors shadow-md"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
          </div>

          {/* Scrub Seek Bar & Duration indicator */}
          <div className="flex flex-col gap-1">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary-pink"
            />
            <div className="flex justify-between text-[8px] text-white/40 font-mono font-medium">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume Control / Mute section */}
          <div className="flex items-center gap-2 border-t border-white/5 pt-2">
            <button
              onClick={toggleMute}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-pink"
            />
          </div>

        </div>
      </div>
    </>
  );
}

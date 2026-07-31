"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import Image from "next/image";

interface PolaroidData {
  id: number;
  src: string;
  title: string;
  caption: string;
  rotation: number;
  offsetX: number;
  offsetY: number;
}

export default function MemoryGallery() {
  const [selectedPhoto, setSelectedPhoto] = useState<PolaroidData | null>(null);

  // Mapping the actual user uploaded images (deduplicated) to memory items
  const photosList: PolaroidData[] = [
    {
      id: 1,
      src: "/photos/media__1785477088680.jpg",
      title: "First Selfie",
      caption: "Our very first selfie. The day my heart skipped a beat when I looked into your beautiful eyes.",
      rotation: -6,
      offsetX: -10,
      offsetY: 5,
    },
    {
      id: 2,
      src: "/photos/media__1785477088770.jpg",
      title: "Movie Date",
      caption: "Sitting side-by-side in the cinema, sharing quiet smiles, holding hands in the dark.",
      rotation: 5,
      offsetX: 15,
      offsetY: -15,
    },
    {
      id: 3,
      src: "/photos/media__1785477088737.jpg",
      title: "Cake Cutting",
      caption: "Watching you cut your cake. Seeing your eyes light up with pure child-like happiness.",
      rotation: -4,
      offsetX: -5,
      offsetY: 20,
    },
    {
      id: 4,
      src: "/photos/media__1785477089033.jpg",
      title: "Cake Feeding",
      caption: "That sweet, playful bite! You feeding me cake and making sure my face was covered in icing.",
      rotation: 7,
      offsetX: 20,
      offsetY: 10,
    },
    {
      id: 5,
      src: "/photos/media__1785477089034.jpg",
      title: "Best Day Out",
      caption: "Dressed up for college event. Walking proud together, knowing you are the best thing in my life.",
      rotation: -3,
      offsetX: -15,
      offsetY: -10,
    },
  ];

  return (
    <div className="relative w-full max-w-6xl mx-auto px-4 py-16 flex flex-col items-center">
      
      {/* Informative micro-interaction hint */}
      <p className="text-xs text-white/40 mb-10 tracking-widest uppercase animate-pulse">
        ✦ Drag the Polaroids to scatter them, click to view caption ✦
      </p>

      {/* Grid of Polaroid Photo Cards */}
      <div className="relative w-full min-h-[500px] md:min-h-[450px] flex flex-wrap justify-center gap-8 md:gap-12 items-center">
        {photosList.map((photo) => (
          <motion.div
            key={photo.id}
            drag
            dragConstraints={{ left: -120, right: 120, top: -120, bottom: 120 }}
            whileDrag={{ scale: 1.05, zIndex: 40 }}
            whileHover={{ scale: 1.05, rotate: photo.rotation * 0.3, zIndex: 30 }}
            initial={{
              opacity: 0,
              scale: 0.8,
              rotate: photo.rotation,
              x: photo.offsetX,
              y: photo.offsetY,
            }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 80, damping: 12 }}
            className="polaroid w-64 cursor-grab active:cursor-grabbing flex-shrink-0 select-none group"
          >
            {/* The photo frame */}
            <div className="relative w-full h-56 bg-neutral-900 overflow-hidden rounded-[2px] pointer-events-none">
              <Image
                src={photo.src}
                alt={photo.title}
                fill
                sizes="(max-width: 768px) 100vw, 300px"
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              
              {/* Zoom overlay badge */}
              <div className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-4 h-4 text-neutral-800" />
              </div>
            </div>

            {/* Handwritten title label */}
            <div className="mt-4 text-center pointer-events-none">
              <h4 className="font-cursive text-3xl text-neutral-800 tracking-wide font-medium">
                {photo.title}
              </h4>
            </div>

            {/* Tap to expand overlay button */}
            <button
              onClick={() => setSelectedPhoto(photo)}
              className="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-20"
              aria-label={`Open ${photo.title}`}
            />
          </motion.div>
        ))}
      </div>

      {/* Expanded Photo Popup Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-4"
          >
            {/* Dark background close listener */}
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setSelectedPhoto(null)}
            />

            {/* Close Button */}
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full cursor-pointer z-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Large focused Polaroid */}
            <motion.div
              initial={{ scale: 0.9, y: 30, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.9, y: 30, rotate: 2 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="polaroid w-full max-w-md pointer-events-auto shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
            >
              {/* Photo Area */}
              <div className="relative w-full aspect-square bg-neutral-900 overflow-hidden rounded-[2px]">
                <Image
                  src={selectedPhoto.src}
                  alt={selectedPhoto.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Title & Detailed Handwritten Caption */}
              <div className="mt-5 px-2 flex flex-col items-center">
                <h3 className="font-cursive text-4xl text-neutral-800 font-bold mb-2">
                  {selectedPhoto.title}
                </h3>
                <p className="font-cursive text-2xl text-neutral-700 text-center leading-relaxed max-w-sm tracking-wide">
                  {selectedPhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

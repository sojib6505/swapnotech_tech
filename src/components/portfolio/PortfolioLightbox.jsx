import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function PortfolioLightbox({ projects, initialIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isOpen, setIsOpen] = useState(true);

  const currentProject = projects[currentIndex];

  // Keyboard navigation: Left Arrow = Previous, Right Arrow = Next, Escape = Close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        setIsOpen(false);
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : projects.length - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev < projects.length - 1 ? prev + 1 : 0));
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, projects.length, onClose]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : projects.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < projects.length - 1 ? prev + 1 : 0));
  };

  const handleOverlayClick = (e) => {
    // Clicking the background overlay closes the popup; clicking the image does not
    if (e.target === e.currentTarget) {
      setIsOpen(false);
      onClose();
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-6 lg:p-8"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label="Project image preview"
    >
      {/* Close button (top-right) */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        onClick={handleClose}
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all focus:outline-none"
        aria-label="Close"
      >
        <span className="text-[24px] leading-none font-normal">✕</span>
      </motion.button>

      {/* Centered image — fits within viewport, preserves proportions, never crops */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative flex items-center justify-center w-full h-full max-w-full max-h-full"
      >
        <img
          src={currentProject?.coverImage?.url}
          alt={currentProject?.title || ''}
          className="max-w-[85vw] max-h-[85vh] object-contain w-auto h-auto"
          loading="lazy"
        />
      </motion.div>

      {/* Navigation controls (sides) + project index (top center) */}
      <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-6 sm:px-8">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="pointer-events-auto absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous"
        >
          <span className="text-[24px] leading-none">←</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-medium text-white tracking-wide"
        >
          {currentIndex + 1} / {projects.length}
        </motion.div>

        <button
          onClick={handleNext}
          disabled={currentIndex === projects.length - 1}
          className="pointer-events-auto absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next"
        >
          <span className="text-[24px] leading-none">→</span>
        </button>
      </div>
    </motion.div>
  );
}
import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

function getYoutubeEmbedUrl(url) {
  if (!url) return '';
  const videoIdMatch =
    url.match(/(?:youtube\.com\/(?:[^/\n\s]+\/\\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/) ||
    url.match(/^([a-zA-Z0-9_-]{11})$/);
  if (!videoIdMatch) return '';
  const videoId = videoIdMatch[1];
  return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
}

function isYoutubeUrl(url) {
  return (
    url?.includes('youtube.com') || url?.includes('youtu.be')
  );
}

export default function VideoPlayerModal({ project, onClose }) {
  const videoRef = useRef(null);
  const iframeRef = useRef(null);
  const [isYoutube, setIsYoutube] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');
  const [directUrl, setDirectUrl] = useState('');

  const projectLiveUrl = project.sections?.find((s) => s.type === 'video_embed')?.data?.videoUrl || project.liveUrl || project.ctaUrl || '';

  useEffect(() => {
    if (isYoutubeUrl(projectLiveUrl)) {
      setIsYoutube(true);
      setEmbedUrl(getYoutubeEmbedUrl(projectLiveUrl));
    } else {
      setIsYoutube(false);
      setDirectUrl(projectLiveUrl);
    }
  }, [projectLiveUrl]);

  // Stop video when modal closes
  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
        videoRef.current.load();
      }
      if (iframeRef.current) {
        iframeRef.current.src = '';
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-6 lg:p-8"
      onClick={(e) => {
        // Close only when clicking the backdrop, not the video player
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Video player"
    >
      {/* Close button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        onClick={onClose}
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all focus:outline-none"
        aria-label="Close video">
        <span className="text-[24px] leading-none font-normal">✕</span>
      </motion.button>

      {/* Video container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative flex items-center justify-center w-full max-w-4xl max-h-[85vh]"
      >
        {isYoutube && embedUrl ? (
          <iframe
            ref={iframeRef}
            src={embedUrl}
            title={project.title || 'Video'}
            className="w-full h-auto aspect-video rounded-xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : directUrl ? (
          <video
            ref={videoRef}
            src={directUrl}
            className="w-full h-auto max-h-[70vh] rounded-xl bg-black object-contain"
            controls
            playsInline
            preload="metadata"
            poster={project.coverImage?.url || undefined}
          />
        ) : (
          <div className="flex h-[300px] w-full items-center justify-center rounded-xl bg-zinc-800 text-zinc-500 text-sm font-medium">
            No video source available
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
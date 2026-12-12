
import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import logo from "../../../public/images/logo.png";
export default function VideoCard({ project, index, onPlay }) {
  const videoSection = project.sections?.find(
    (section) => section.type === 'video_embed'
  );

  const videoUrl =
    videoSection?.data?.videoUrl ||
    project.liveUrl ||
    project.ctaUrl ||
    '';

  const isYoutube = /youtube\.com|youtu\.be/i.test(videoUrl);

  // Extract YouTube video ID
  const videoIdMatch = videoUrl.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );

  const videoId = videoIdMatch?.[1] || null;

  // YouTube thumbnail URLs
  const youtubeThumbnail = videoId
    ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
    : '';

  const fallbackThumbnail = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : '';

  const thumbnailUrl = isYoutube
    ? youtubeThumbnail
    : project.coverImage?.url || '';

  const handleThumbnailError = (e) => {
    if (isYoutube && e.currentTarget.src !== fallbackThumbnail) {
      e.currentTarget.src = fallbackThumbnail;
    } else {
      e.currentTarget.style.display = 'none';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="break-inside-avoid group cursor-pointer"
    >
      <div
        onClick={() => onPlay(project)}
        className="relative aspect-video overflow-hidden bg-zinc-900"
      >
        {/* Video Thumbnail */}
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={project.title || 'Video thumbnail'}
            onError={handleThumbnailError}
            className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-800">
            <span className="text-sm font-medium text-zinc-500">
              Video
            </span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform duration-300 group-hover:scale-110">
            <div className="absolute inset-0 animate-pulse rounded-full bg-orange-600/20" />

            <Play
              className="ml-1 h-6 w-6 text-zinc-900"
              fill="currentColor"
              strokeWidth={2}
            />
          </div>
        </div>

        {/* YouTube Badge */}
        {isYoutube && (
          <div className="absolute left-3 top-3 flex h-6 items-center gap-1 rounded-full  px-2 py-0.5 text-xs font-bold ">
            <img src={logo} alt="YouTube" className="h-full w-full object-contain" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

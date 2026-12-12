import React, { useEffect, useRef, useState } from 'react';
import { Play, Loader2, VideoOff, User } from 'lucide-react';
import { useIsPresent } from 'framer-motion';

/* ---------- Shared helpers ---------- */

export function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

// <img> that renders a fallback node when the file is missing or fails to load
export function SafeImage({ src, alt = '', className, fallback = null }) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed) return fallback;

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* ---------- TYPE A: portrait + caption ---------- */

function PortraitMedia({ item }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-xl bg-[#FFF7ED]">
      <SafeImage
        src={item.clientImage}
        alt={`${item.clientName}, ${item.clientRole}`}
        className="absolute inset-0 h-full w-full object-cover"
        fallback={
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FFF7ED] to-[#FDBA74]/40">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white font-display text-3xl font-bold text-[#F97316] shadow-[0_8px_30px_rgba(249,115,22,0.15)]">
              {getInitials(item.clientName) || <User className="h-8 w-8" />}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#71717A]">
              Photo placeholder
            </span>
          </div>
        }
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09090B]/80 via-[#09090B]/35 to-transparent p-5 pt-16">
        <p className="font-display text-lg font-bold leading-tight text-white">
          {item.clientName}
        </p>
        <p className="mt-0.5 text-sm text-white/80">{item.clientRole}</p>
      </div>
    </div>
  );
}

/* ---------- TYPE B: company logo ---------- */

function LogoMedia({ item }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 overflow-hidden rounded-xl bg-[#FFF7ED] p-8">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
        style={{
          backgroundImage: 'radial-gradient(#F97316 0.8px, transparent 0.8px)',
          backgroundSize: '22px 22px',
        }}
      />

      <div className="relative flex h-40 w-40 items-center justify-center rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_12px_40px_rgba(24,24,27,0.06)] sm:h-48 sm:w-48">
        <SafeImage
          src={item.companyLogo}
          alt={`${item.companyName} logo`}
          className="h-full w-full object-contain"
          fallback={
            <span className="font-display text-5xl font-black text-[#F97316]">
              {getInitials(item.companyName)}
            </span>
          }
        />
      </div>

      <p className="relative font-display text-lg font-bold text-[#18181B]">
        {item.companyName}
      </p>
    </div>
  );
}

/* ---------- TYPE C: inline video ---------- */

function VideoMedia({ item }) {
  const videoRef = useRef(null);
  const isPresent = useIsPresent();

  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(!item.mediaUrl);

  // Pause as soon as this card starts leaving (client switched)
  useEffect(() => {
    if (!isPresent) videoRef.current?.pause();
  }, [isPresent]);

  // Pause on unmount
  useEffect(() => {
    const el = videoRef.current;
    return () => el?.pause();
  }, [started]);

  const handlePlay = () => {
    if (!item.mediaUrl) {
      setFailed(true);
      return;
    }
    setFailed(false);
    setLoading(true);
    setStarted(true);
  };

  const handleReset = () => {
    setStarted(false);
    setLoading(false);
    setFailed(!item.mediaUrl);
  };

  const unavailable = (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#09090B]/90 p-6 text-center">
      <VideoOff className="h-8 w-8 text-[#FDBA74]" aria-hidden="true" />
      <p className="text-sm text-white/80">
        This video is unavailable right now.
      </p>
      <button
        type="button"
        onClick={handleReset}
        className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#FDBA74]"
      >
        Back
      </button>
    </div>
  );

  return (
    <div className="absolute inset-0 overflow-hidden rounded-xl bg-[#09090B]">
      {!started ? (
        <>
          <SafeImage
            src={item.posterImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            fallback={
              <div
                className="absolute inset-0 bg-gradient-to-br from-[#18181B] via-[#27272A] to-[#F97316]/30"
                aria-hidden="true"
              />
            }
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-[#09090B]/20" />

          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play video testimonial from ${item.clientName}`}
            className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F97316] text-white shadow-[0_10px_35px_rgba(249,115,22,0.45)] transition-transform duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-[#FDBA74] sm:h-20 sm:w-20">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
          </button>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
            <div>
              <p className="font-display text-lg font-bold leading-tight text-white">
                {item.clientName}
              </p>
              <p className="mt-0.5 text-sm text-white/80">{item.clientRole}</p>
            </div>

            {item.videoDuration && (
              <span className="shrink-0 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[11px] text-white">
                {item.videoDuration}
              </span>
            )}
          </div>

          {failed && unavailable}
        </>
      ) : (
        <>
          <video
            ref={videoRef}
            src={item.mediaUrl}
            poster={item.posterImage || undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            aria-label={`Video testimonial from ${item.clientName}`}
            onCanPlay={() => setLoading(false)}
            onPlaying={() => setLoading(false)}
            onWaiting={() => setLoading(true)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            className="absolute inset-0 h-full w-full bg-[#09090B] object-contain"
          />

          {loading && !failed && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#09090B]/40">
              <Loader2
                className="h-8 w-8 animate-spin text-[#FDBA74]"
                aria-label="Loading video"
              />
            </div>
          )}

          {failed && unavailable}
        </>
      )}
    </div>
  );
}

/* ---------- Public component ---------- */

export default function TestimonialMedia({ item }) {
  if (item.mediaType === 'video') return <VideoMedia item={item} />;
  if (item.mediaType === 'logo') return <LogoMedia item={item} />;
  return <PortraitMedia item={item} />;
}
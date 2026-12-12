import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';

export default function ThankYouPopup({ pkg, submittedInfo, onClose }) {
  const closeRef = useRef(null);

  // Focus close button on mount for accessibility
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div className="flex min-h-full flex-col items-center justify-center px-5 py-12 text-center sm:px-10">
      {/* Success animation ring */}
      <motion.div
        className="relative mb-8 flex h-24 w-24 items-center justify-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
      >
        {/* Outer pulsing ring */}
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-orange-300"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.2, opacity: 0 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
        />
        {/* Middle ring */}
        <span className="absolute inset-2 rounded-full border border-orange-200" />
        {/* Icon circle */}
        <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
          <CheckCircle2 className="h-8 w-8 text-orange-600" strokeWidth={2} />
        </span>
      </motion.div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.45, ease: [0.22, 0.9, 0.3, 1] }}
      >
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
          Thank You for Reaching Out!
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-500 sm:text-base">
          We've received your project inquiry. Our team will review your requirements and get in touch with you soon.
        </p>
      </motion.div>

      {/* Summary card */}
      <motion.div
        className="mt-8 w-full max-w-sm rounded-2xl border border-zinc-100 bg-zinc-50 px-6 py-5 text-left"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <p className="mb-4 text-xs font-mono font-semibold uppercase tracking-widest text-orange-600">
          Inquiry Summary
        </p>
        <dl className="space-y-3">
          {submittedInfo?.name && (
            <div className="flex items-start justify-between gap-3">
              <dt className="text-xs font-medium text-zinc-400 shrink-0">Name</dt>
              <dd className="text-xs font-semibold text-zinc-700 text-right">{submittedInfo.name}</dd>
            </div>
          )}
          <div className="flex items-start justify-between gap-3">
            <dt className="text-xs font-medium text-zinc-400 shrink-0">Package</dt>
            <dd className="text-xs font-semibold text-zinc-700 text-right">{pkg.title}</dd>
          </div>
          {submittedInfo?.email && (
            <div className="flex items-start justify-between gap-3">
              <dt className="text-xs font-medium text-zinc-400 shrink-0">Email</dt>
              <dd className="text-xs font-semibold text-zinc-700 text-right break-all">{submittedInfo.email}</dd>
            </div>
          )}
          {submittedInfo?.phone && (
            <div className="flex items-start justify-between gap-3">
              <dt className="text-xs font-medium text-zinc-400 shrink-0">Phone</dt>
              <dd className="text-xs font-semibold text-zinc-700 text-right">{submittedInfo.phone}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3">
          <p className="text-xs text-orange-700 leading-relaxed">
            Our team typically responds within <strong>24 business hours</strong>. We'll reach out to the contact details you provided.
          </p>
        </div>
      </motion.div>

      {/* Close button */}
      <motion.button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="mt-8 inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-7 py-3 text-sm font-semibold text-zinc-700 transition-all hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.98]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        aria-label="Close inquiry modal"
      >
        <X className="h-4 w-4" />
        Close
      </motion.button>
    </div>
  );
}

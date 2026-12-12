import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import PortfolioShowcase from './PortfolioShowcase';
import ClientInformationForm from './ClientInformationForm';
import ServiceCustomizationForm from './ServiceCustomizationForm';
import ThankYouPopup from './ThankYouPopup';

// Steps: 'portfolio' → 'form' → 'customization' → 'thankyou'

const STEPS = ['portfolio', 'form', 'customization', 'thankyou'];

const stepVariants = {
  enter: (dir) => ({
    x: dir > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.38, ease: [0.22, 0.9, 0.3, 1] },
  },
  exit: (dir) => ({
    x: dir > 0 ? '-100%' : '100%',
    opacity: 0,
    transition: { duration: 0.28, ease: [0.22, 0.9, 0.3, 1] },
  }),
};

export default function ProjectInquiryModal({ pkg, onClose }) {
  const [step, setStep] = useState('portfolio');
  const [direction, setDirection] = useState(1);
  // Submitted basic info — stored here so customization can reference it
  const [submittedInfo, setSubmittedInfo] = useState(null);

  // Lock body scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // Escape key to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const goTo = (nextStep) => {
    const ci = STEPS.indexOf(step);
    const ni = STEPS.indexOf(nextStep);
    setDirection(ni > ci ? 1 : -1);
    setStep(nextStep);
  };

  // Step labels for the progress bar
  const progressSteps = [
    { key: 'portfolio', label: 'Our Work' },
    { key: 'form', label: 'Your Info' },
    { key: 'customization', label: 'Customize' },
    { key: 'thankyou', label: 'Done' },
  ];
  const currentIndex = STEPS.indexOf(step);

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Modal panel */}
        <motion.div
          key="modal-panel"
          className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          style={{ maxHeight: 'calc(100vh - 48px)' }}
          initial={{ scale: 0.96, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 0.9, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={`Project inquiry for ${pkg.title}`}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 bg-white px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700 shrink-0">
                {pkg.title}
              </span>
              <span className="hidden text-xs text-zinc-400 sm:block truncate">
                Project Inquiry
              </span>
            </div>

            {/* Progress bar */}
            {step !== 'thankyou' && (
              <div className="hidden sm:flex items-center gap-1.5 mx-4">
                {progressSteps.slice(0, 3).map((s, i) => (
                  <React.Fragment key={s.key}>
                    <div className="flex items-center gap-1">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${
                          i < currentIndex
                            ? 'bg-orange-600 text-white'
                            : i === currentIndex
                            ? 'bg-orange-600 text-white ring-2 ring-orange-200'
                            : 'bg-zinc-100 text-zinc-400'
                        }`}
                      >
                        {i < currentIndex ? '✓' : i + 1}
                      </span>
                      <span
                        className={`text-[10px] font-medium ${
                          i <= currentIndex ? 'text-zinc-700' : 'text-zinc-400'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < 2 && (
                      <div
                        className={`h-px w-6 transition-colors duration-300 ${
                          i < currentIndex ? 'bg-orange-400' : 'bg-zinc-200'
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry"
              className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Step content — horizontally animated */}
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {step === 'portfolio' && (
                <motion.div
                  key="portfolio"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 overflow-y-auto"
                >
                  <PortfolioShowcase
                    pkg={pkg}
                    onNext={() => goTo('form')}
                    onClose={onClose}
                  />
                </motion.div>
              )}

              {step === 'form' && (
                <motion.div
                  key="form"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 overflow-y-auto"
                >
                  <ClientInformationForm
                    pkg={pkg}
                    onBack={() => goTo('portfolio')}
                    onSuccess={(info) => {
                      setSubmittedInfo(info);
                      goTo('customization');
                    }}
                  />
                </motion.div>
              )}

              {step === 'customization' && (
                <motion.div
                  key="customization"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 overflow-y-auto"
                >
                  <ServiceCustomizationForm
                    pkg={pkg}
                    submittedInfo={submittedInfo}
                    onSkip={() => goTo('thankyou')}
                    onSuccess={() => goTo('thankyou')}
                  />
                </motion.div>
              )}

              {step === 'thankyou' && (
                <motion.div
                  key="thankyou"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 overflow-y-auto"
                >
                  <ThankYouPopup
                    pkg={pkg}
                    submittedInfo={submittedInfo}
                    onClose={onClose}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

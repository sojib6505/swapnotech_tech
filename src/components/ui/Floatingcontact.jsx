
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Phone,
  MessageCircle,
  FileText,
  ArrowUpRight,
  X,
} from "lucide-react";

import logo from "../../../public/images/logo.png";

// Contact Information
const PHONE_NUMBER = "8801994366641";

const DEFAULT_MESSAGE =
  "Hello! I visited your website and I'd like to know more about your services.";

export default function FloatingContact({
  phone = PHONE_NUMBER,
  message = DEFAULT_MESSAGE,
}) {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // Contact URLs
  const callHref = `tel:+${phone}`;

  const whatsappHref = `https://wa.me/${phone}?text=${encodeURIComponent(
    message
  )}`;

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Close popup with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Navigate to Contact Page
  const handleContactForm = () => {
    setIsOpen(false);
    navigate("/contact");
  };

  return (
    <>
      <style>{`
        /* Floating Animation */
        @keyframes fc-float {
          0%, 100% {
            transform: translateY(0);
            box-shadow:
              0 6px 16px -2px rgba(234, 88, 12, 0.35),
              0 2px 6px rgba(0, 0, 0, 0.35);
          }

          50% {
            transform: translateY(-9px);
            box-shadow:
              0 16px 28px -4px rgba(234, 88, 12, 0.5),
              0 4px 10px rgba(0, 0, 0, 0.3);
          }
        }

        .fc-bob {
          animation: fc-float 3.2s ease-in-out infinite;
        }

        /* Popup Animation */
        @keyframes fc-popup-in {
          from {
            opacity: 0;
            transform: translateY(12px) scale(.96);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .fc-popup {
          animation: fc-popup-in 0.25s cubic-bezier(.22,.9,.3,1) both;
          transform-origin: bottom right;
        }

        /* Action Buttons */
        .fc-action {
          transition:
            background .2s ease,
            transform .2s ease,
            border-color .2s ease;
        }

        .fc-action:hover {
          background: #FFF7ED;
          border-color: rgba(249, 115, 22, .3);
          transform: translateX(-3px);
        }

        /* Main Button */
        .fc-main {
          transition: transform .25s ease, background .25s ease;
        }

        .fc-main:hover {
          transform: scale(1.06);
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .fc-bob {
            animation: none;
          }

          .fc-popup {
            animation: none;
          }

          .fc-action,
          .fc-main {
            transition: none;
          }
        }
      `}</style>

      {/* Floating Contact Container */}
      <div
        className="fixed z-[999] right-4 bottom-5 md:right-6 md:bottom-6"
        style={{
          marginBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        {/* Popup Menu */}
        {isOpen && (
          <div
            ref={menuRef}
            className="fc-popup absolute bottom-[68px] right-0 w-[260px] sm:w-[280px]"
            role="dialog"
            aria-label="Contact options"
          >
            <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-[0_12px_45px_rgba(0,0,0,0.16)] p-3">

              {/* Popup Header */}
              <div className="flex items-center justify-between px-2 pt-1 pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Let's connect
                  </h3>

                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Choose how you'd like to reach us.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close contact menu"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 transition"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Contact Form */}
              <button
                type="button"
                onClick={handleContactForm}
                className="fc-action w-full flex items-center gap-3 p-3 rounded-xl border border-transparent text-left"
              >
                <span className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <FileText size={19} />
                </span>

                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-zinc-900">
                    Schedule a free consultation
                  </span>

                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Send us your inquiry
                  </span>
                </span>

                <ArrowUpRight size={16} className="text-zinc-400" />
              </button>

              {/* WhatsApp */}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                aria-label="Contact us on WhatsApp"
                className="fc-action w-full flex items-center gap-3 p-3 rounded-xl border border-transparent"
              >
                <span className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <MessageCircle size={19} />
                </span>

                <span className="flex-1 min-w-0 text-left">
                  <span className="block text-sm font-semibold text-zinc-900">
                    WhatsApp
                  </span>

                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Chat with our team
                  </span>
                </span>

                <ArrowUpRight size={16} className="text-zinc-400" />
              </a>

              {/* Phone Call */}
              <a
                href={callHref}
                onClick={() => setIsOpen(false)}
                aria-label="Call us"
                className="fc-action w-full flex items-center gap-3 p-3 rounded-xl border border-transparent"
              >
                <span className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <Phone size={19} />
                </span>

                <span className="flex-1 min-w-0 text-left">
                  <span className="block text-sm font-semibold text-zinc-900">
                    Call Us
                  </span>

                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Talk directly with us
                  </span>
                </span>

                <ArrowUpRight size={16} className="text-zinc-400" />
              </a>
            </div>

            {/* Popup Arrow */}
            <div className="absolute -bottom-[6px] right-5 w-3 h-3 bg-white border-r border-b border-zinc-200 rotate-45" />
          </div>
        )}

        {/* Main Floating Button */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close contact menu" : "Open contact menu"}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="fc-main group relative flex items-center justify-center w-14 h-14 rounded-xl bg-[#4a4d43] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          <span className="fc-bob flex items-center justify-center w-full h-full rounded-xl bg-[#4a4d43] text-white overflow-hidden">
            {isOpen ? (
              <X size={25} />
            ) : (
              <img
                className="w-7 h-7 object-contain"
                src={logo}
                alt="Contact"
              />
            )}
          </span>

          {/* Desktop Tooltip */}
          <span className="pointer-events-none hidden md:block absolute right-full top-1/2 -translate-y-1/2 mr-3 whitespace-nowrap rounded-lg bg-[#18181B] border border-zinc-700 px-3 py-1.5 text-xs font-medium text-white opacity-0 translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
            Contact
          </span>
        </button>
      </div>
    </>
  );
}

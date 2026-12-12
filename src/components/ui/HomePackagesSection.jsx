
import React from "react";
import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import { monthlyTiers } from "../../data/packagesData";

// Individual Package Card
function HomePackageCard({ tier }) {
  const featured = tier.featured;

  return (
    <div
      className={`relative flex h-full min-w-0 flex-col rounded-xl border p-2 transition-all duration-300 sm:rounded-2xl sm:p-5 ${
        featured
          ? "border-zinc-800 bg-zinc-950 text-white shadow-lg shadow-orange-500/10"
          : "border-zinc-200 bg-white text-white hover:shadow-lg"
      }`}
    >
      {featured && (
        <span className="absolute -top-2 right-1 rounded-full bg-orange-600 px-1.5 py-0.5 text-[8px] font-semibold text-white sm:-top-3 sm:right-4 sm:px-3 sm:py-1 sm:text-xs">
          Popular
        </span>
      )}

      <h3 className="break-words text-slate-800 text-[11px] font-bold leading-tight sm:text-base">
        {tier.name}
      </h3>

      <p
        className={`mt-1 text-[9px] leading-tight sm:text-xs ${
          featured ? "text-zinc-800" : "text-zinc-500"
        }`}
      >
        {tier.tagline}
      </p>

      <div className="mt-3 flex flex-col sm:mt-5 sm:flex-row sm:items-baseline sm:gap-2">
        <span className="text-2xl text-black font-bold tracking-tight sm:text-4xl">
          {tier.posts}
        </span>

        <span
          className={`text-[9px] leading-tight sm:text-xs ${
            featured ? "text-zinc-700" : "text-zinc-700"
          }`}
        >
          Posts / Month
        </span>
      </div>

      <div
        className={`my-3 border-t sm:my-4 ${
          featured ? "border-zinc-800" : "border-zinc-100"
        }`}
      />

      <ul className="flex-1 space-y-2 sm:space-y-2.5">
        {tier.highlights.slice(0, 3).map((item) => (
          <li
            key={item}
            className="flex min-w-0 items-start gap-1 text-[9px] leading-tight sm:gap-2 sm:text-xs"
          >
            <Check className="mt-0.5 h-3 w-3 shrink-0 text-orange-500 sm:h-3.5 sm:w-3.5" />

            <span
              className={`break-words ${
                featured ? "text-zinc-300" : "text-zinc-300"
              }`}
            >
              {item}
            </span>
          </li>
        ))}
      </ul>

      <Link
        to={`/contact?package=${encodeURIComponent(
          `Monthly ${tier.name}`
        )}`}
        className={`mt-4 flex items-center justify-center gap-1 rounded-lg px-1 py-2 text-[9px] font-semibold transition-colors sm:mt-5 sm:gap-2 sm:px-3 sm:py-2.5 sm:text-xs ${
          featured
            ? "bg-orange-600 text-white hover:bg-orange-500"
            : "border border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white"
        }`}
      >
        Get Started
        <ArrowRight className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
      </Link>
    </div>
  );
}

// Home Packages Section
export default function HomePackagesSection() {
  return (
    <section className="bg-zinc-50 py-8 sm:py-12">

      {/* Animated CTA Styles */}
      <style>{`
        .cta-float {
          animation: cta-float 4s ease-in-out infinite;
          isolation: isolate;
        }

        @keyframes cta-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        .cta-border {
          background: conic-gradient(
            from 0deg,
            transparent 0deg,
            #f97316 70deg,
            #fdba74 110deg,
            transparent 160deg,
            transparent 240deg,
            #f97316 300deg,
            transparent 360deg
          );
          animation: cta-border-spin 3s linear infinite;
        }

        @keyframes cta-border-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cta-float,
          .cta-border {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mb-6 text-center sm:mb-8">
          <h2 className="text-xl font-bold tracking-tight text-orange-600 sm:text-3xl">
            Choose Your Growth Plan
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-xs text-zinc-500 sm:text-sm">
            Simple and flexible monthly packages designed to grow your business.
          </p>
        </div>

        {/* Package Cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-5 xl:grid-cols-4">
          {monthlyTiers.slice(0, 4).map((tier, index) => (
            <div
              key={tier.id}
              className={index === 3 ? "hidden xl:block" : ""}
            >
              <HomePackageCard tier={tier} />
            </div>
          ))}
        </div>

        {/* Animated Contact CTA */}
        <div className="mt-6 flex justify-center sm:mt-8">
          <Link
            to="/contact"
            className="cta-float group relative inline-flex items-center gap-2 overflow-hidden rounded-xl p-[1.5px] text-sm font-semibold text-white"
          >
            {/* Rotating Orange Border */}
            <span
              className="cta-border pointer-events-none absolute inset-[-150%]"
              aria-hidden="true"
            />

            {/* Button Content */}
            <span className="relative z-10 inline-flex items-center gap-2 rounded-[10px] bg-zinc-950 px-6 py-3 transition-colors duration-300 group-hover:bg-zinc-900">
              Let's Discuss Your Project

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
}

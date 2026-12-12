
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { projectPackages } from "../../data/packagesData";

const HomeProjectPackagesSection = () => {
  const [currentPage, setCurrentPage] = useState(0);

  const mobilePageSize = 2;
  const totalPages = Math.ceil(projectPackages.length / mobilePageSize);

  const visiblePackages = projectPackages.slice(
    currentPage * mobilePageSize,
    currentPage * mobilePageSize + mobilePageSize
  );

  return (
    <section className="ways-bg relative overflow-hidden border-b border-zinc-900 py-20 sm:py-28">
      <div className="ways-orb-left" aria-hidden="true" />
      <div className="ways-orb-right" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Solutions Built Around{" "}
            <span className="text-orange-500">Your Needs.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Explore our project-based services and find the right solution to
            bring your ideas to life.
          </p>
        </div>

        {/* Desktop: 4 Cards in One Row */}
        <div className="hidden grid-cols-4 gap-5 lg:grid">
          {projectPackages.map((pkg, index) => (
            <ProjectCard key={pkg.title || index} pkg={pkg} />
          ))}
        </div>

        {/* Mobile / Tablet: 2 Cards in One Row */}
        <div className="grid grid-cols-2 gap-3 lg:hidden">
          {visiblePackages.map((pkg, index) => (
            <ProjectCard
              key={`${pkg.title || index}-${currentPage}`}
              pkg={pkg}
            />
          ))}
        </div>

        {/* Mobile Navigation */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-end gap-3 lg:hidden">
            <span className="mr-auto text-xs text-zinc-500">
              {currentPage + 1} / {totalPages}
            </span>

            {/* Previous Button */}
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.max(0, prev - 1))
              }
              disabled={currentPage === 0}
              aria-label="Previous packages"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 text-white transition-colors hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowLeft size={17} />
            </button>

            {/* Next Button */}
            <button
              onClick={() =>
                setCurrentPage((prev) =>
                  Math.min(totalPages - 1, prev + 1)
                )
              }
              disabled={currentPage >= totalPages - 1}
              aria-label="Next packages"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 text-white transition-colors hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowRight size={17} />
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

const ProjectCard = ({ pkg }) => {
  return (
    <div className="group flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/5 sm:p-6">

      {/* Card Title */}
      <h3 className="mb-2 text-sm font-bold leading-snug text-white transition-colors duration-300 group-hover:text-orange-400 sm:mb-3 sm:text-xl">
        {pkg.title}
      </h3>

      {/* Description */}
      <p className="mb-3 text-[11px] leading-relaxed text-zinc-400 sm:mb-6 sm:text-sm">
        {pkg.description}
      </p>

      {/* Bottom CTA */}
      <Link
        to={`/contact?package=${encodeURIComponent(pkg.id)}`}
        className="mt-auto inline-flex items-center gap-1 border-t border-zinc-800 pt-3 text-[10px] font-semibold leading-snug text-zinc-200 transition-colors duration-300 hover:text-orange-400 sm:gap-2 sm:pt-5 sm:text-sm"
      >
        Discuss This Project

        <ArrowRight
          size={13}
          className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4"
        />
      </Link>
    </div>
  );
};

export default HomeProjectPackagesSection;

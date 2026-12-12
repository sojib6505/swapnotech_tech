
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ArrowRight,
  Info,
  ChevronDown,
  Sparkles,
} from "lucide-react";

import {
  monthlyTiers,
  featureGroups,
  projectPackages,
  adSpendNote,
} from "../data/packagesData";

const quoteUrl = (name) => `/contact?package=${encodeURIComponent(name)}`;

/* ---------- small pieces ---------- */

function Cell({ value }) {
  if (value === true) {
    return (
      <Check
        className="mx-auto h-4 w-4 text-orange-600"
        strokeWidth={2.5}
        aria-label="Included"
      />
    );
  }

  if (value === false || value === null || value === undefined) {
    return <span className="text-zinc-300" aria-label="Not included">—</span>;
  }

  return (
    <span className="text-sm font-medium text-zinc-800">
      {value}
    </span>
  );
}

/* ---------- Monthly plan card ---------- */

// function TierCard({ tier, animDelay = 0 }) {
//   const featured = tier.featured;

//   return (
//     <div
//       className={`pkg-tier-card relative flex flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-300 reveal ${
//         featured
//           ? "border-zinc-800 bg-zinc-950 text-white shadow-2xl shadow-orange-500/10 lg:-translate-y-3"
//           : "border-zinc-200 bg-white text-zinc-950 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-200/70"
//       }`}
//       style={{ transitionDelay: `${animDelay}s` }}
//     >
//       {featured && (
//         <span
//           className="pkg-glow-ring pointer-events-none absolute inset-0 rounded-2xl"
//           aria-hidden="true"
//         />
//       )}

//       {featured && (
//         <span className="absolute left-6 top-0 rounded-b-lg bg-orange-600 px-3 py-1 text-xs font-semibold text-white">
//           Most popular
//         </span>
//       )}

//       <div className="relative">
//         <h3 className="text-lg font-semibold">{tier.name}</h3>

//         <p
//           className={`mt-1 min-h-[40px] text-sm ${
//             featured ? "text-zinc-400" : "text-zinc-500"
//           }`}
//         >
//           {tier.tagline}
//         </p>

//         <div className="mt-6 min-h-[76px]">
//           {tier.price ? (
//             <>
//               <div className="flex items-baseline gap-1.5">
//                 <span className="text-3xl font-bold tracking-tight">
//                   ৳{tier.price.toLocaleString("en-US")}
//                 </span>
//               </div>
//               <span
//                 className={`text-sm ${
//                   featured ? "text-zinc-400" : "text-zinc-500"
//                 }`}
//               >
//                 / month
//               </span>
//             </>
//           ) : (
//             <>
//               <span className="text-2xl font-bold tracking-tight">
//                 {tier.priceLabel}
//               </span>
//               <p
//                 className={`mt-1 text-xs ${
//                   featured ? "text-zinc-400" : "text-zinc-500"
//                 }`}
//               >
//                 Custom pricing based on your needs
//               </p>
//             </>
//           )}
//         </div>

//         {tier.highlights && (
//           <ul
//             className={`mt-5 flex-1 space-y-3 border-t pt-5 text-sm ${
//               featured ? "border-zinc-800" : "border-zinc-100"
//             }`}
//           >
//             {tier.highlights.map((item) => (
//               <li key={item} className="flex items-start gap-2.5">
//                 <Check
//                   className="mt-0.5 h-4 w-4 shrink-0 text-orange-500"
//                   strokeWidth={2.5}
//                 />
//                 <span className={featured ? "text-zinc-200" : "text-zinc-700"}>
//                   {item}
//                 </span>
//               </li>
//             ))}
//           </ul>
//         )}

//         <Link
//           to={quoteUrl(`Monthly ${tier.name}`)}
//           className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
//             featured
//               ? "bg-orange-600 text-white hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/20"
//               : "border border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white"
//           }`}
//         >
//           {tier.price ? "Choose Plan" : "Request a Quote"}
//           <ArrowRight className="h-4 w-4" />
//         </Link>

//         <Link
//           to={`/contact?customize=${tier.id}`}
//           className={`mt-3 inline-flex items-center justify-center gap-1.5 text-sm font-medium transition-colors ${
//             featured
//               ? "text-zinc-400 hover:text-orange-400"
//               : "text-zinc-500 hover:text-orange-600"
//           }`}
//         >
//           <Sparkles className="h-3.5 w-3.5" />
//           Customize this plan
//         </Link>
//       </div>
//     </div>
//   );
// }


/* ---------- Desktop comparison table ---------- */

function CompareTable() {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        <colgroup>
          <col style={{ width: "240px" }} />
          {monthlyTiers.map((tier) => (
            <col key={tier.id} />
          ))}
        </colgroup>

        <thead>
          <tr>
            <th className="bg-white px-5 py-5 text-left text-sm font-medium text-zinc-500">
              Compare plans
            </th>

            {monthlyTiers.map((tier) => (
              <th
                key={tier.id}
                className={`px-4 py-5 text-center text-base font-semibold ${
                  tier.featured
                    ? "bg-orange-50 text-orange-700"
                    : "bg-white text-zinc-950"
                }`}
              >
                {tier.name}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {featureGroups.map((group) => (
            <React.Fragment key={group.label}>
              <tr>
                <td
                  colSpan={5}
                  className="border-t border-zinc-200 bg-zinc-50 px-5 py-3.5 text-left text-xs font-bold uppercase tracking-[0.12em] text-zinc-500"
                >
                  {group.label}
                </td>
              </tr>

              {group.rows.map((row, rowIndex) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className={`border-t border-zinc-100 px-5 py-4 text-left text-sm font-normal text-zinc-700 ${
                      rowIndex === 0 ? "border-t-0" : ""
                    }`}
                  >
                    {row.label}
                  </th>

                  {row.values.map((value, index) => (
                    <td
                      key={index}
                      className={`border-t border-zinc-100 px-4 py-4 text-center align-middle ${
                        monthlyTiers[index].featured
                          ? "bg-orange-50/60"
                          : "bg-white"
                      }`}
                    >
                      {value === "Get a Quote" ||
                      value === "Request a Proposal" ? (
                        <Link
                          to={quoteUrl(value)}
                          className="text-sm font-semibold text-orange-600 underline-offset-4 transition-colors hover:text-orange-700 hover:underline"
                        >
                          {value}
                        </Link>
                      ) : (
                        <Cell value={value} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}


/* ---------- Mobile comparison accordion ---------- */

function CompareAccordion() {
  const [openTier, setOpenTier] = useState(
    monthlyTiers.find((tier) => tier.featured)?.id
  );

  return (
    <div className="space-y-3 lg:hidden">
      {monthlyTiers.map((tier, index) => {
        const isOpen = openTier === tier.id;

        return (
          <div
            key={tier.id}
            className={`overflow-hidden rounded-xl border transition-colors ${
              isOpen
                ? "border-orange-200 bg-white"
                : "border-zinc-200 bg-white"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenTier(isOpen ? null : tier.id)}
              className="flex w-full items-center justify-between px-4 py-4 text-left"
            >
              <span className="flex items-center gap-2 font-semibold text-zinc-950">
                {tier.name}

                {tier.featured && (
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
                    Popular
                  </span>
                )}
              </span>

              <ChevronDown
                className={`h-4 w-4 text-zinc-400 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="border-t border-zinc-100 px-4 pb-4">
                {featureGroups.map((group) => (
                  <div key={group.label} className="pt-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      {group.label}
                    </p>

                    <dl className="space-y-3">
                      {group.rows.map((row) => {
                        const value = row.values[index];

                        return (
                          <div
                            key={row.label}
                            className="flex items-start justify-between gap-4 text-sm"
                          >
                            <dt className="text-zinc-600">{row.label}</dt>

                            <dd className="min-w-[3rem] text-right">
                              {value === "Get a Quote" ||
                              value === "Request a Proposal" ? (
                                <Link
                                  to={quoteUrl(value)}
                                  className="text-sm font-semibold text-orange-600 underline-offset-4 transition-colors hover:text-orange-700 hover:underline"
                                >
                                  {value}
                                </Link>
                              ) : (
                                <Cell value={value} />
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


/* ---------- One-time project card ---------- */

function ProjectCard({ pkg, animDelay = 0 }) {
  return (
    <div
      className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-zinc-200/70 reveal"
      style={{ transitionDelay: `${animDelay}s` }}
    >
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <Sparkles className="h-5 w-5" />
      </div>

      <h3 className="text-xl font-semibold text-zinc-950">
        {pkg.title}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
        {pkg.description}
      </p>

      <ul className="mt-6 flex-1 space-y-3">
        {pkg.features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 text-sm text-zinc-700"
          >
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-orange-500"
              strokeWidth={2.5}
            />
            {feature}
          </li>
        ))}
      </ul>

      <Link
        to={quoteUrl(pkg.title)}
        className="mt-7 inline-flex items-center gap-2 self-start text-sm font-semibold text-zinc-950 transition-colors hover:text-orange-600"
      >
        Request a Quote
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}


/* ---------- Main page ---------- */

const NAV_OFFSET = 88;

export default function PackagesPage() {
  const [tab, setTab] = useState("monthly");
  const tabsRef = useRef(null);

  useEffect(() => {
    if (window.location.hash) return;

    const goToPackages = () => {
      if (!tabsRef.current) return;

      const top =
        tabsRef.current.getBoundingClientRect().top +
        window.scrollY -
        NAV_OFFSET;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: "auto",
      });
    };

    goToPackages();

    const raf = requestAnimationFrame(goToPackages);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");

    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [tab]);

  return (
    <div className="bg-white">
      <style>{`
        @keyframes pkg-glow-spin {
          0% {
            box-shadow:
              0 0 0 0 rgba(249,115,22,.0),
              0 0 0 2px rgba(249,115,22,.25);
          }
          50% {
            box-shadow:
              0 0 32px 4px rgba(249,115,22,.20),
              0 0 0 2px rgba(249,115,22,.45);
          }
          100% {
            box-shadow:
              0 0 0 0 rgba(249,115,22,.0),
              0 0 0 2px rgba(249,115,22,.25);
          }
        }

        .pkg-glow-ring {
          animation: pkg-glow-spin 2.5s ease-in-out infinite;
          border-radius: inherit;
        }

        @keyframes pkg-float {
          0%, 100% { transform: translate(-50%, 100%) scale(1); }
          50% { transform: translate(-50%, 90%) scale(1.12); }
        }

        .pkg-cta-orb {
          animation: pkg-float 5s ease-in-out infinite;
        }

        .pkg-hero-orb {
          background: radial-gradient(
            closest-side,
            rgba(249,115,22,.18),
            rgba(249,115,22,.06) 55%,
            transparent 100%
          );
        }

        .reveal {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity .6s ease,
            transform .6s cubic-bezier(.22,.9,.3,1);
        }

        .reveal.is-visible {
          opacity: 1;
          transform: none;
        }

        .reveal-delay-1 { transition-delay: .1s; }
        .reveal-delay-2 { transition-delay: .2s; }
        .reveal-delay-3 { transition-delay: .3s; }
        .reveal-delay-4 { transition-delay: .4s; }

        @media (prefers-reduced-motion: reduce) {
          .reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .pkg-glow-ring {
            animation: none;
            box-shadow: 0 0 0 2px rgba(249,115,22,.35);
          }

          .pkg-cta-orb {
            animation: none;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="pkg-hero-orb pointer-events-none absolute -right-24 -top-24 md:-top-0 h-[480px] w-[480px] rounded-full"
          aria-hidden="true"
        />

        <div
          className="pkg-hero-orb pointer-events-none absolute -left-32 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full opacity-60"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-center px-4 pb-10 pt-12 sm:px-6 sm:pt-24 lg:px-8">

          <h1 className=" uppercase max-w-5xl text-center  font-extrabold  text-3xl md:text-4xl ">
            Plans built around your <span className="font-italic text-orange-700">growth.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-center text-base leading-relaxed text-zinc-600 sm:text-lg">
            Pick a monthly plan or a one-time project. Every quote is shaped
            around your goals, so you only pay for what you need.
          </p>

          {/* Tabs */}
         
        </div>
      </section>

      {/* MONTHLY PLANS */}
      {tab === "monthly" ? (
        <>
          {/* Pricing cards */}
          {/* <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 pt-3 sm:grid-cols-2 xl:grid-cols-4">
              {monthlyTiers.map((tier, index) => (
                <TierCard
                  key={tier.id}
                  tier={tier}
                  animDelay={index * 0.1}
                />
              ))}
            </div>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3.5 text-sm text-zinc-600 reveal">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <p>{adSpendNote}</p>
            </div>
          </section> */}

          {/* Comparison */}
          <section className="mx-auto max-w-7xl px-4 pb-15 sm:px-6 lg:px-8">
          
             <h2 className="text-center text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl reveal ">
              Choose Your <span className="font-italic">Growth</span> Plan
            </h2>
         <div className="mt-2 mb-2 flex items-center justify-center reveal">
               <div
            ref={tabsRef}
            className=" inline-flex  rounded-full bg-zinc-100 p-1"
            role="tablist"
            aria-label="Package type"
          >
            {[
              { id: "monthly", label: "Monthly Plans" },
              { id: "projects", label: "One-time Projects" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  tab === item.id
                    ? "bg-orange-600 text-white shadow"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
         </div>
          
            <div className="overflow-hidden rounded-2xl border border-zinc-200 reveal reveal-delay-1">
              <CompareTable />
              <CompareAccordion />
            </div>
          </section>
        </>
      ) : (
        /* ONE-TIME PROJECTS */
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-center  reveal">
           <div>
            <p className="mt-2 hidden md:block max-w-xl text-sm leading-relaxed text-zinc-500">
              Flexible creative, marketing and strategic solutions designed around
              your individual project.
            </p>
           </div>
            <div className="mt-2 mb-2 flex items-center justify-center reveal">
               <div
            ref={tabsRef}
            className=" inline-flex  rounded-full bg-zinc-100 p-1"
            role="tablist"
            aria-label="Package type"
          >
            {[
              { id: "monthly", label: "Monthly Plans" },
              { id: "projects", label: "One-time Projects" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  tab === item.id
                    ? "bg-orange-600 text-white shadow"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
         </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projectPackages.map((pkg, index) => (
              <ProjectCard
                key={pkg.id}
                pkg={pkg}
                animDelay={index * 0.1}
              />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 mt-5 pb-20 md:mt-10 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-6 py-14 text-center sm:px-12">
          <div
            className="pkg-cta-orb pointer-events-none absolute bottom-0 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-orange-500/20 blur-3xl"
            aria-hidden="true"
          />

          <div 
            className="pointer-events-none absolute right-12 top-6 h-32 w-32 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgba(249,115,22,.18), transparent 100%)",
            }}
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute left-12 top-8 h-24 w-24 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgba(249,115,22,.12), transparent 100%)",
            }}
            aria-hidden="true"
          />

          <h2 className="relative text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Not sure which one fits?
          </h2>

          <p className="relative mx-auto mt-3 max-w-xl text-zinc-400">
            Tell us your goal and we'll recommend a plan or build a custom one.
          </p>

          <Link
            to="/contact"
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/30"
          >
            Talk to us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}


import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown } from "lucide-react";

import {
  monthlyTiers,
  featureGroups,
} from "../../data/packagesData";

const quoteUrl = (name) =>
  `/contact?package=${encodeURIComponent(name)}`;

/* ---------- Cell Component ---------- */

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
    return (
      <span className="text-zinc-300" aria-label="Not included">
        —
      </span>
    );
  }

  return (
    <span className="text-sm font-medium text-zinc-800">
      {value}
    </span>
  );
}

/* ---------- Plan Value ---------- */

function PlanValue({ value }) {
  if (
    value === "Get a Quote" ||
    value === "Request a Proposal"
  ) {
    return (
      <Link
        to={quoteUrl(value)}
        className="text-sm font-semibold text-orange-600 underline-offset-4 transition-colors hover:text-orange-700 hover:underline"
      >
        {value}
      </Link>
    );
  }

  return <Cell value={value} />;
}

/* ---------- Desktop Comparison Table ---------- */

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
                      <PlanValue value={value} />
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

/* ---------- Mobile Comparison Accordion ---------- */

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
              onClick={() =>
                setOpenTier(isOpen ? null : tier.id)
              }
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
                            <dt className="text-zinc-600">
                              {row.label}
                            </dt>

                            <dd className="min-w-[3rem] text-right">
                              <PlanValue value={value} />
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

/* ---------- Main Compare Plans Component ---------- */


export default function ComparePlans() {
  return (
    <section className="relative w-full bg-[#FFFCF9] text-[#18181B] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="mb-5 text-center text-2xl md:text-3xl font-bold tracking-tight text-zinc-950 sm:text-3xl uppercase">
          Your Brand. Your <span className="text-orange-900 text-3xl font-extrabold">Strategy</span>. Your Growth.
        </h2>
         <p className="text-center text-lg text-gray-700 mb-5">
          Everything from creative content to strategic marketing, tailored to your business goals and growth stage.
        </p>
        <div className="overflow-hidden rounded-2xl border border-zinc-200">
          <CompareTable />
          <CompareAccordion />
        </div>
      </div>
    </section>
  );
}


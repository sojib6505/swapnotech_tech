
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Layers,
  Sparkles,
} from 'lucide-react';

function isValidExternalUrl(url) {
  if (!url || typeof url !== 'string') return false;

  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getDefaultCtaLabel(projectType) {
  switch (projectType) {
    case 'ecommerce':
      return 'Explore Online Store';
    case 'branding':
      return 'View Brand Experience';
    case 'uiux':
      return 'Explore Design';
    case 'marketing':
      return 'View Live Campaign';
    case 'restaurant':
      return 'Visit Restaurant Site';
    default:
      return 'Visit Live Website';
  }
}

// Normalize chart data and safely handle invalid values.
function getValidChartData(data) {
  const rawData = Array.isArray(data?.chart?.data)
    ? data.chart.data
    : Array.isArray(data?.chartData)
      ? data.chartData
      : [];

  return rawData
    .map((point) => ({
      label: String(point?.label ?? '').trim(),
      value: Number(point?.value),
    }))
    .filter(
      (point) =>
        point.label &&
        Number.isFinite(point.value)
    );
}

function LineChart({ data }) {
  if (!data || data.length === 0) return null;

  const width = 500;
  const height = 240;

  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 35;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const values = data.map((point) => point.value);

  const minValue = Math.min(0, ...values);
  const maxValue = Math.max(0, ...values);
  const valueRange = maxValue - minValue || 1;

  const getX = (index) => {
    if (data.length === 1) return width / 2;

    return (
      paddingLeft +
      (index / (data.length - 1)) * chartWidth
    );
  };

  const getY = (value) => {
    return (
      paddingTop +
      ((maxValue - value) / valueRange) * chartHeight
    );
  };

  const points = data.map((point, index) => ({
    ...point,
    x: getX(index),
    y: getY(point.value),
  }));

  const polylinePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(' ');

  const zeroY = getY(0);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Campaign performance line graph"
      >
        {/* Horizontal grid lines */}
        {[0, 1, 2, 3, 4].map((index) => {
          const y = paddingTop + (index / 4) * chartHeight;

          return (
            <line
              key={index}
              x1={paddingLeft}
              y1={y}
              x2={width - paddingRight}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeDasharray="4 5"
            />
          );
        })}

        {/* Zero baseline */}
        {minValue < 0 && maxValue > 0 && (
          <line
            x1={paddingLeft}
            y1={zeroY}
            x2={width - paddingRight}
            y2={zeroY}
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeDasharray="3 3"
          />
        )}

        {/* Performance line */}
        {points.length > 1 && (
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#F97316"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#F97316"
              stroke="#18181B"
              strokeWidth="2"
            />

            <title>
              {point.label}: {point.value}
            </title>
          </g>
        ))}

        {/* X-axis labels */}
        {points.map((point, index) => (
          <text
            key={`label-${index}`}
            x={point.x}
            y={height - 8}
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.65"
            fontSize="11"
          >
            {point.label.length > 12
              ? `${point.label.slice(0, 10)}…`
              : point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function DynamicSection({ section }) {
  const { type, title, subtitle, data = {} } = section;

  switch (type) {
    case 'text':
    case 'custom_content':
      if (!data.body && !title) return null;

      return (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          {title && (
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              {title}
            </h2>
          )}

          {subtitle && (
            <p className="mt-2 text-base font-medium text-brand-orange">
              {subtitle}
            </p>
          )}

          {data.body && (
            <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-zinc-600 sm:text-lg">
              {data.body}
            </div>
          )}
        </section>
      );

    case 'image_showcase':
      if (!data.imageUrl) return null;

      return (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-6 max-w-3xl">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-600">{subtitle}</p>
              )}
            </div>
          )}

          <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 shadow-lg">
            <img
              src={data.imageUrl}
              alt={data.caption || title || 'Project showcase'}
              loading="lazy"
              className="w-full object-cover"
            />
          </div>

          {data.caption && (
            <p className="mt-3 text-center text-sm text-zinc-500">
              {data.caption}
            </p>
          )}
        </section>
      );

    case 'image_gallery': {
      const images = Array.isArray(data.images)
        ? data.images.filter(
            (image) => image?.url || typeof image === 'string'
          )
        : [];

      if (images.length === 0) return null;

      return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-8 max-w-3xl">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-600">{subtitle}</p>
              )}
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, idx) => {
              const src = typeof img === 'string' ? img : img.url;

              return (
                <div
                  key={idx}
                  className="group overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100"
                >
                  <img
                    src={src}
                    alt={
                      typeof img === 'string'
                        ? `${title || 'Gallery'} ${idx + 1}`
                        : img.caption || `${title || 'Gallery'} ${idx + 1}`
                    }
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    case 'feature_grid': {
      const items = Array.isArray(data.items)
        ? data.items.filter((item) => item?.title)
        : [];

      if (items.length === 0) return null;

      return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-8 max-w-3xl">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-600">{subtitle}</p>
              )}
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <CheckCircle2 className="h-6 w-6 text-brand-orange" />

                <h3 className="mt-4 text-lg font-bold text-zinc-950">
                  {item.title}
                </h3>

                {item.description && (
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'statistics': {
      const stats = Array.isArray(data.stats)
        ? data.stats.filter(
            (stat) =>
              stat?.value !== undefined &&
              stat?.value !== null &&
              String(stat.value).trim() !== '' &&
              stat?.label &&
              String(stat.label).trim() !== ''
          )
        : [];

      // New structure: data.chart.data
      // Backward compatibility: data.chartData
      const chartData = getValidChartData(data);

      const chartEnabled =
        data.chartEnabled !== false &&
        chartData.length > 0 &&
        (!data.chart?.type || data.chart.type === 'line');

      const hasMetrics = stats.length > 0;
      const hasChart = chartEnabled;

      if (!hasMetrics && !hasChart) return null;

      return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-zinc-950 px-6 py-10 text-white sm:px-10 sm:py-12">
            {(title || subtitle) && (
              <div className="mb-8 max-w-2xl">
                {title && (
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {title}
                  </h2>
                )}

                {subtitle && (
                  <p className="mt-2 text-zinc-400">{subtitle}</p>
                )}
              </div>
            )}

            {/* Chart + Metrics */}
            {hasChart && hasMetrics ? (
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                {/* Left: Line Graph */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="mb-5">
                    <h3 className="text-sm font-semibold text-zinc-200">
                      Campaign Performance
                    </h3>

                    <p className="mt-1 text-xs text-zinc-500">
                      Performance over time
                    </p>
                  </div>

                  <LineChart data={chartData} />
                </div>

                {/* Right: Performance Metrics */}
                <div className="grid grid-cols-2 gap-x-5 gap-y-7 border-t border-zinc-800 pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  {stats.map((stat, idx) => (
                    <div
                      key={`${stat.label}-${idx}`}
                      className="min-w-0 border-l border-zinc-800 pl-4"
                    >
                      <div className="break-words text-2xl font-extrabold text-brand-orange sm:text-3xl">
                        {stat.value}
                      </div>

                      <div className="mt-1 text-xs font-medium text-zinc-400 sm:text-sm">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : hasChart ? (
              <div className="max-w-3xl">
                <h3 className="mb-5 text-sm font-semibold text-zinc-200">
                  Campaign Performance
                </h3>

                <LineChart data={chartData} />
              </div>
            ) : (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, idx) => (
                  <div
                    key={`${stat.label}-${idx}`}
                    className="border-l border-zinc-800 pl-5"
                  >
                    <div className="break-words text-3xl font-extrabold text-brand-orange sm:text-4xl">
                      {stat.value}
                    </div>

                    <div className="mt-1 text-sm font-medium text-zinc-300">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    case 'process_timeline': {
      const steps = Array.isArray(data.steps)
        ? data.steps.filter((step) => step?.title)
        : [];

      if (steps.length === 0) return null;

      return (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-8 max-w-3xl">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-600">{subtitle}</p>
              )}
            </div>
          )}

          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="flex gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm font-bold text-brand-orange">
                  {step.step || String(idx + 1).padStart(2, '0')}
                </span>

                <div>
                  <h3 className="text-lg font-bold text-zinc-950">
                    {step.title}
                  </h3>

                  {step.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'website_preview':
      if (!data.imageUrl && !isValidExternalUrl(data.url)) return null;

      return (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-6 max-w-3xl">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-600">{subtitle}</p>
              )}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100 px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>

              {data.url && (
                <span className="truncate rounded-md bg-white px-3 py-1 text-xs text-zinc-500">
                  {data.url}
                </span>
              )}

              <Globe className="h-4 w-4 text-zinc-400" />
            </div>

            {data.imageUrl && (
              <img
                src={data.imageUrl}
                alt={title || 'Website preview'}
                className="w-full object-cover"
              />
            )}
          </div>
        </section>
      );

    case 'tech_showcase': {
      const items = Array.isArray(data.technologies)
        ? data.technologies
        : [];

      if (items.length === 0) return null;

      return (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          {title && (
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
              {title}
            </h2>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {items.map((tech, idx) => (
              <span
                key={idx}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      );
    }

    case 'video_embed':
      if (!isValidExternalUrl(data.videoUrl)) return null;

      return (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          {title && (
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-zinc-950">
              {title}
            </h2>
          )}

          <div className="aspect-video overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-950 shadow-lg">
            <iframe
              src={data.videoUrl}
              title={title || 'Project video'}
              className="h-full w-full"
              allowFullScreen
            />
          </div>
        </section>
      );

    case 'custom_cta':
      if (!isValidExternalUrl(data.url)) return null;

      return (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-zinc-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              {title && (
                <h3 className="text-2xl font-bold">{title}</h3>
              )}

              {subtitle && (
                <p className="mt-2 text-zinc-400">{subtitle}</p>
              )}
            </div>

            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-orange-hover"
            >
              {data.label || 'Learn More'}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      );

    default:
      return null;
  }
}

export default function PortfolioCaseStudyView({
  project,
  related = [],
  isPreview = false,
}) {
  const ctaHref = isValidExternalUrl(project.ctaUrl)
    ? project.ctaUrl
    : isValidExternalUrl(project.liveUrl)
      ? project.liveUrl
      : '';

  const ctaText =
    project.ctaLabel || getDefaultCtaLabel(project.projectType);

  const sortedSections = [...(project.sections || [])].sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );

  const isDarkHero = ['branding', 'restaurant', 'uiux'].includes(
    project.projectType
  );

  return (
    <article className="min-h-screen bg-zinc-50/50 pb-24">
      {isPreview && (
        <div className="sticky top-0 z-50 flex items-center justify-between bg-amber-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 shadow">
          <span>
            Admin Draft Preview Mode — Not visible to public
          </span>

          <Link
            to={`/admin/portfolio/edit/${project._id}`}
            className="underline"
          >
            Back to Editor
          </Link>
        </div>
      )}

      {/* Category-Aware Hero */}
      <header
        className={`pt-28 pb-16 sm:pt-36 sm:pb-20 ${
          isDarkHero
            ? 'bg-zinc-950 text-white'
            : 'border-b border-zinc-200 bg-white text-zinc-950'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/portfolio"
            className={`inline-flex items-center gap-2 text-sm font-semibold transition ${
              isDarkHero
                ? 'text-zinc-400 hover:text-white'
                : 'text-zinc-500 hover:text-zinc-950'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-8"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {project.category?.name && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/15 px-3.5 py-1 text-xs font-semibold text-brand-orange">
                    <Sparkles className="h-3.5 w-3.5" />
                    {project.category.name}
                  </span>
                )}

                {project.year && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      isDarkHero
                        ? 'bg-zinc-800 text-zinc-300'
                        : 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
                    {project.year}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                {project.title}
              </h1>

              <p
                className={`mt-5 max-w-2xl text-lg leading-relaxed ${
                  isDarkHero ? 'text-zinc-300' : 'text-zinc-600'
                }`}
              >
                {project.shortDescription}
              </p>

              {ctaHref && (
                <div className="mt-8">
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-brand-orange-hover"
                  >
                    {ctaText}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </motion.div>

            {/* Metadata Sidebar */}
            <div
              className={`rounded-2xl p-6 lg:col-span-4 ${
                isDarkHero
                  ? 'border border-zinc-800 bg-zinc-900'
                  : 'border border-zinc-200 bg-zinc-50'
              }`}
            >
              <dl className="space-y-4 text-sm">
                {project.client && (
                  <div>
                    <dt
                      className={
                        isDarkHero ? 'text-zinc-400' : 'text-zinc-500'
                      }
                    >
                      Client
                    </dt>

                    <dd className="mt-0.5 font-semibold">
                      {project.client}
                    </dd>
                  </div>
                )}

                {project.category?.name && (
                  <div>
                    <dt
                      className={
                        isDarkHero ? 'text-zinc-400' : 'text-zinc-500'
                      }
                    >
                      Discipline
                    </dt>

                    <dd className="mt-0.5 font-semibold">
                      {project.category.name}
                    </dd>
                  </div>
                )}

                {project.technologies?.length > 0 && (
                  <div>
                    <dt
                      className={
                        isDarkHero ? 'text-zinc-400' : 'text-zinc-500'
                      }
                    >
                      Technologies &amp; Tools
                    </dt>

                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                            isDarkHero
                              ? 'bg-zinc-800 text-zinc-200'
                              : 'bg-white text-zinc-700 ring-1 ring-zinc-200'
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {project.coverImage?.url && (
        <div className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-900 shadow-2xl">
            <img
              src={project.coverImage.url}
              alt={project.title}
              className="max-h-[620px] w-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Overview */}
      {project.overview && (
        <section className="mx-auto max-w-4xl px-4 pt-16 pb-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-orange">
            <Layers className="h-4 w-4" />
            Project Overview
          </div>

          <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-zinc-700">
            {project.overview}
          </p>
        </section>
      )}

      {/* Dynamic Content Sections */}
      <div>
        {sortedSections.map((sec) => (
          <DynamicSection
            key={sec.id}
            section={sec}
          />
        ))}
      </div>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="mx-auto mt-16 max-w-7xl border-t border-zinc-200 px-4 pt-16 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
              Related Projects
            </h2>

            <Link
              to="/portfolio"
              className="text-sm font-semibold text-brand-orange hover:underline"
            >
              View all work
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item._id}
                to={`/portfolio/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[16/10] bg-zinc-900">
                  {item.coverImage?.url && (
                    <img
                      src={item.coverImage.url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="p-5">
                  <span className="text-xs font-semibold text-brand-orange">
                    {item.category?.name}
                  </span>

                  <h3 className="mt-1 text-lg font-bold text-zinc-950 group-hover:text-brand-orange">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

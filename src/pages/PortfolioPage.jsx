
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Search,
  Sparkles,
  FolderOpen,
  ChevronDown,
  TrendingUp,
  BarChart3,
  CalendarDays,
  Target,
} from 'lucide-react';

import { api } from '../services/api';
import GraphicsBrandingCard from '../components/portfolio/GraphicsBrandingCard';
import PortfolioLightbox from '../components/portfolio/PortfolioLightbox';
import VideoCard from '../components/portfolio/VideoCard';
import VideoPlayerModal from '../components/portfolio/VideoPlayerModal';

const MARKETING_CATEGORY_SLUG = 'digital-marketing';

const isMarketingProject = (project) =>
  project.category?.slug === MARKETING_CATEGORY_SLUG ||
  project.projectType === 'marketing';

const isVideoProject = (project) =>
  project.category?.slug === 'video';

const getStatisticsSection = (project) =>
  project.sections?.find((section) => section.type === 'statistics');

const getCampaignChartData = (project) => {
  const section = getStatisticsSection(project);

  if (!section) return [];

  const data = section.data || {};

  if (data.chartEnabled === false) return [];

  const rawData = Array.isArray(data.chart?.data)
    ? data.chart.data
    : Array.isArray(data.chartData)
      ? data.chartData
      : [];

  return rawData
    .filter(
      (point) =>
        point?.label !== undefined &&
        point?.label !== null &&
        String(point.label).trim() !== '' &&
        point?.value !== undefined &&
        point?.value !== null &&
        String(point.value).trim() !== ''
    )
    .map((point) => ({
      label: String(point.label).trim(),
      value: Number(point.value),
    }))
    .filter((point) => Number.isFinite(point.value));
};

const getCampaignStats = (project) => {
  const section = getStatisticsSection(project);
  const stats = section?.data?.stats;

  if (!Array.isArray(stats)) return [];

  return stats.filter(
    (item) =>
      item?.label &&
      item?.value !== undefined &&
      item?.value !== null &&
      String(item.value).trim() !== ''
  );
};

const getCampaignMetricDescriptor = (project) => {
  const section = getStatisticsSection(project);
  const data = section?.data || {};
  const chart = data.chart || {};

  return String(
    chart.metric ||
      chart.metricName ||
      chart.label ||
      data.metric ||
      data.metricName ||
      section?.subtitle ||
      section?.title ||
      ''
  )
    .trim()
    .toLowerCase();
};

const getAgencyGrowthData = (projects) => {
  if (!projects.length) return null;

  const chartProjects = projects.map((project) => ({
    project,
    data: getCampaignChartData(project),
    metric: getCampaignMetricDescriptor(project),
  }));

  if (chartProjects.some((item) => !item.data.length || !item.metric)) {
    return null;
  }

  const first = chartProjects[0];
  const firstLabels = first.data.map((point) => point.label);
  const metric = first.metric;

  const comparable = chartProjects.every((item) => {
    const labels = item.data.map((point) => point.label);

    return (
      item.metric === metric &&
      labels.length === firstLabels.length &&
      labels.every((label, index) => label === firstLabels[index])
    );
  });

  if (!comparable) return null;

  return {
    metric,
    data: firstLabels.map((label, index) => ({
      label,
      value: chartProjects.reduce(
        (total, item) => total + item.data[index].value,
        0
      ),
    })),
  };
};

/* Reusable bar chart calculations for campaign charts. */
const getBarChartMetrics = (chartData) => {
  const width = 100;
  const baseline = 58;
  const topPadding = 9;

  const maxValue = Math.max(
    ...chartData.map((point) => Math.max(point.value, 0)),
    1
  );

  const slotWidth = width / Math.max(chartData.length, 1);
  const barWidth = Math.min(9, slotWidth * 0.56);
  const availableHeight = baseline - topPadding;

  return chartData.map((point, index) => {
    const barHeight =
      (Math.max(point.value, 0) / maxValue) * availableHeight;

    return {
      ...point,
      x: index * slotWidth + (slotWidth - barWidth) / 2,
      y: baseline - barHeight,
      width: barWidth,
      height: barHeight,
    };
  });
};

const ProjectCard = React.forwardRef(function ProjectCard(
  { project, index },
  ref
) {
  const categoryName = project.category?.name || 'Project';
  const tags =
    (project.technologies?.length ? project.technologies : project.tags) || [];

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.3),
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-2xl hover:shadow-zinc-200/70"
    >
      <Link to={`/portfolio/${project.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
          {project.coverImage?.url ? (
            <img
              src={project.coverImage.url}
              alt={project.title || 'Portfolio project'}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 p-6">
              <span className="text-2xl font-bold tracking-tight text-white/20">
                {project.title}
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-zinc-900 shadow-sm backdrop-blur-sm">
              {categoryName}
            </span>
          </div>

          <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-zinc-900 opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100 group-hover:bg-brand-orange group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-400">
            <span>{project.client || 'Swapno Tech'}</span>
            {project.year && <span>{project.year}</span>}
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-brand-orange">
            {project.title}
          </h2>

          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-600">
            {project.shortDescription}
          </p>

          {tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-4">
              {tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </motion.article>
  );
});

// Bar chart preview used in All Projects.
function MarketingCampaignGraph({ project, index }) {
  const chartData = useMemo(
    () => getCampaignChartData(project),
    [project]
  );

  const bars = useMemo(
    () => getBarChartMetrics(chartData),
    [chartData]
  );

  if (!chartData.length) return null;

  const categoryName = project.category?.name || 'Marketing & Campaign';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.06, 0.3),
      }}
      className="group"
    >
      <Link
        to="/portfolio?category=digital-marketing"
        className="block overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              {categoryName}
            </span>

            <h3 className="mt-2 truncate text-lg font-bold text-white transition-colors group-hover:text-orange-400 sm:text-xl">
              {project.title}
            </h3>

            <p className="mt-1 text-sm text-zinc-400">
              {project.client || 'Swapno Tech'}
              {project.year ? ` · ${project.year}` : ''}
            </p>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-white transition-colors group-hover:bg-orange-500">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-7 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4 sm:p-5">
          <div className="mb-5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-300 sm:text-sm">
              Campaign Performance
            </span>

            <span className="flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Performance
            </span>
          </div>

          <svg
            viewBox="0 0 100 65"
            preserveAspectRatio="none"
            className="h-36 w-full overflow-visible sm:h-44"
            role="img"
            aria-label={`Campaign performance bar chart for ${project.title}`}
          >
            {[10, 25, 40, 55].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="100"
                y2={y}
                stroke="#3f3f46"
                strokeWidth="0.35"
                strokeDasharray="2 2"
              />
            ))}

            {bars.map((bar, barIndex) => (
              <rect
                key={`${bar.label}-${barIndex}`}
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={Math.max(bar.height, 0.5)}
                rx="1.2"
                fill="#F97316"
                opacity="0.9"
              >
                <title>
                  {bar.label}: {bar.value.toLocaleString()}
                </title>
              </rect>
            ))}
          </svg>

          <div
            className="mt-3 grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))`,
            }}
          >
            {chartData.map((point, pointIndex) => (
              <div
                key={`${point.label}-${pointIndex}`}
                className="min-w-0 text-center"
              >
                <p className="truncate text-[10px] font-medium text-zinc-500 sm:text-xs">
                  {point.label}
                </p>
                <p className="mt-1 truncate text-[10px] font-semibold text-zinc-300 sm:text-xs">
                  {point.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="text-sm font-semibold text-zinc-300 transition-colors group-hover:text-white">
            Explore Campaign Results
          </span>

          <ArrowUpRight className="h-4 w-4 text-orange-400 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </Link>
    </motion.article>
  );
}

// Individual campaign card with compact overview + BAR chart layout.
function CampaignPerformanceCard({ project, index, expanded, onToggle }) {
  const chartData = useMemo(
    () => getCampaignChartData(project),
    [project]
  );

  const bars = useMemo(
    () => getBarChartMetrics(chartData),
    [chartData]
  );

  const stats = useMemo(
    () => getCampaignStats(project),
    [project]
  );

  const sections = (project.sections || []).filter(
    (section) => section.type !== 'statistics'
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
      className={`overflow-hidden rounded-3xl border bg-white shadow-[0_8px_35px_rgba(24,24,27,0.045)] transition-all duration-300 ${
        expanded
          ? 'border-orange-300 shadow-xl shadow-orange-100/50'
          : 'border-zinc-200/80 hover:border-orange-200'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="block w-full p-5 text-left sm:p-6"
      >
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          {/* Campaign Overview */}
          <div className="flex min-w-0 flex-col justify-center">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-orange-600">
                  Campaign {project.year ? `· ${project.year}` : ''}
                </span>

                <h3 className="mt-2 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                  {project.title}
                </h3>

                <p className="mt-1 text-xs font-medium text-zinc-400">
                  {project.client || 'Swapno Tech'}
                </p>
              </div>

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                  expanded
                    ? 'rotate-180 bg-orange-500 text-white'
                    : 'bg-orange-50 text-orange-600'
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-500">
              {project.shortDescription || 'Campaign performance overview'}
            </p>

            {stats.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2">
                {stats.slice(0, 4).map((stat, statIndex) => (
                  <div
                    key={`${stat.label}-${statIndex}`}
                    className="rounded-xl border border-zinc-100 bg-zinc-50 p-3"
                  >
                    <p className="truncate text-lg font-bold text-zinc-900 sm:text-xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 truncate text-[11px] font-medium text-zinc-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4 text-xs font-semibold text-zinc-500">
              <span>
                {expanded ? 'Hide campaign details' : 'Explore campaign details'}
              </span>
              <span className="text-orange-500">
                {expanded ? 'Close' : 'View details'}
              </span>
            </div>
          </div>

          {/* Campaign Performance BAR Chart */}
          <div className="min-w-0 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-700 sm:text-sm">
                Campaign Performance
              </span>

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                Campaign data
              </span>
            </div>

            {chartData.length > 0 ? (
              <>
                <svg
                  viewBox="0 0 100 65"
                  preserveAspectRatio="none"
                  className="h-32 w-full overflow-visible sm:h-36"
                  role="img"
                  aria-label={`Campaign performance bar chart for ${project.title}`}
                >
                  {[10, 25, 40, 55].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="100"
                      y2={y}
                      stroke="#e4e4e7"
                      strokeWidth="0.4"
                      strokeDasharray="2 2"
                    />
                  ))}

                  {bars.map((bar, barIndex) => (
                    <motion.rect
                      key={`${bar.label}-${barIndex}`}
                      x={bar.x}
                      y={bar.y}
                      width={bar.width}
                      height={Math.max(bar.height, 0.5)}
                      rx="1.2"
                      fill="#F97316"
                      initial={{ scaleY: 0, opacity: 0.4 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={{
                        duration: 0.65,
                        delay: barIndex * 0.06,
                        ease: 'easeOut',
                      }}
                      style={{
                        transformOrigin: `${bar.x + bar.width / 2}px 58px`,
                      }}
                    >
                      <title>
                        {bar.label}: {bar.value.toLocaleString()}
                      </title>
                    </motion.rect>
                  ))}
                </svg>

                <div
                  className="mt-3 grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))`,
                  }}
                >
                  {chartData.map((point, pointIndex) => (
                    <div
                      key={`${point.label}-${pointIndex}`}
                      className="min-w-0 text-center"
                    >
                      <p className="truncate text-[10px] font-medium text-zinc-400">
                        {point.label}
                      </p>
                      <p className="mt-1 truncate text-[10px] font-bold text-zinc-700">
                        {point.value.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="py-8 text-center text-xs text-zinc-400">
                No campaign chart data has been added yet.
              </p>
            )}
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="campaign-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-6 border-t border-zinc-200 bg-zinc-50/70 p-5 sm:p-6">
              {project.overview && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">
                    Campaign Overview
                  </h4>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-zinc-600">
                    {project.overview}
                  </p>
                </div>
              )}

              {sections.map((section, sectionIndex) => (
                <CampaignDetailSection
                  key={section._id || `${section.type}-${sectionIndex}`}
                  section={section}
                />
              ))}

              {project.coverImage?.url && (
                <div>
                  <h4 className="mb-3 text-sm font-bold text-zinc-900">
                    Campaign Visual
                  </h4>
                  <img
                    src={project.coverImage.url}
                    alt={project.title}
                    loading="lazy"
                    className="max-h-80 w-full rounded-xl border border-zinc-200 object-cover"
                  />
                </div>
              )}

              {!project.overview &&
                sections.length === 0 &&
                !project.coverImage?.url && (
                  <p className="text-sm text-zinc-500">
                    More campaign details have not been added yet.
                  </p>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

// Overall Agency Growth remains a Line Chart.
function AgencyGrowthChart({ data, metric }) {
  if (!data?.length) return null;

  const width = 760;
  const height = 300;
  const paddingX = 18;
  const paddingTop = 24;
  const paddingBottom = 18;

  const values = data.map((point) => point.value);
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 0);
  const range = maxValue - minValue || 1;

  const getX = (index) =>
    data.length === 1
      ? width / 2
      : paddingX + (index / (data.length - 1)) * (width - paddingX * 2);

  const getY = (value) =>
    paddingTop +
    ((maxValue - value) / range) * (height - paddingTop - paddingBottom);

  const points = data
    .map((point, index) => `${getX(index)},${getY(point.value)}`)
    .join(' ');

  const areaPoints = [
    `${getX(0)},${height - paddingBottom}`,
    ...data.map((point, index) => `${getX(index)},${getY(point.value)}`),
    `${getX(data.length - 1)},${height - paddingBottom}`,
  ].join(' ');

  const latestPoint = data[data.length - 1];

  return (
    <section className="grid items-stretch gap-5 lg:grid-cols-[1.45fr_1fr]">
      {/* Left Card: Growth Graph */}
      <div className="flex min-w-0 flex-col justify-center overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_8px_35px_rgba(24,24,27,0.045)] sm:p-7 lg:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
            <span className="text-xs font-semibold text-zinc-600 sm:text-sm">
              Agency Performance
            </span>
          </div>

          <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-orange-600 sm:text-xs">
            Growth Trend
          </span>
        </div>

        <div className="min-w-0">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="h-64 w-full overflow-visible sm:h-72 lg:h-[360px]"
            role="img"
            aria-label={`Overall agency growth chart showing ${metric}`}
          >
            <defs>
              <linearGradient
                id="agencyGrowthFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0.015" />
              </linearGradient>
            </defs>

            {[0, 1, 2, 3, 4].map((line) => {
              const y =
                paddingTop +
                (line / 4) * (height - paddingTop - paddingBottom);

              return (
                <line
                  key={line}
                  x1="0"
                  y1={y}
                  x2={width}
                  y2={y}
                  stroke="#e4e4e7"
                  strokeWidth="1"
                  strokeDasharray="4 7"
                />
              );
            })}

            <motion.polygon
              points={areaPoints}
              fill="url(#agencyGrowthFill)"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
            />

            {data.length > 1 && (
              <motion.polyline
                points={points}
                fill="none"
                stroke="#F97316"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
              />
            )}

            {data.map((point, index) => (
              <circle
                key={`${point.label}-${index}`}
                cx={getX(index)}
                cy={getY(point.value)}
                r="5"
                fill="#F97316"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            ))}
          </svg>
        </div>

        <div
          className="mt-5 grid gap-2 border-t border-zinc-100 pt-4"
          style={{
            gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          }}
        >
          {data.map((point, index) => (
            <div
              key={`${point.label}-${index}`}
              className="min-w-0 text-center"
            >
              <p className="truncate text-[10px] font-medium text-zinc-400 sm:text-xs">
                {point.label}
              </p>
              <p className="mt-1 truncate text-[10px] font-bold text-zinc-800 tabular-nums sm:text-xs">
                {point.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Card: Agency Overview */}
      <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_8px_35px_rgba(24,24,27,0.045)] sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-100/70 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
            <TrendingUp className="h-3.5 w-3.5" />
            Agency Overview
          </div>

          <h3 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-zinc-950 sm:text-4xl">
            Overall Agency
            <span className="block text-brand-orange">Growth.</span>
          </h3>

          <p className="mt-4 max-w-md text-sm leading-7 text-zinc-500">
            Combined {metric} performance across all clients and campaigns.
            A clear overview of our agency's growth and performance over time.
          </p>
        </div>

        <div className="relative mt-8">
          <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50/90 to-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
              <BarChart3 className="h-4 w-4 text-orange-500" />
              Latest Total
            </div>

            <p className="mt-3 break-words text-4xl font-extrabold tracking-tight text-zinc-950 tabular-nums sm:text-5xl">
              {latestPoint.value.toLocaleString()}
            </p>

            <p className="mt-2 text-sm font-medium text-zinc-500">
              {latestPoint.label}
            </p>
          </div>

          <div className="mt-5 flex items-start gap-3 border-t border-zinc-100 pt-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
              <Target className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tracking Metric
              </p>
              <p className="mt-1 break-words text-sm font-bold capitalize text-zinc-800">
                {metric}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
// Display available non-statistics section content inside campaign cards.
function CampaignDetailSection({ section }) {
  const data = section.data || {};
  const title = section.title || data.title || '';

  const description =
    data.body ||
    data.description ||
    data.content ||
    '';

  const images = Array.isArray(data.images)
    ? data.images
    : data.imageUrl
      ? [{ url: data.imageUrl, caption: data.caption }]
      : [];

  const items = Array.isArray(data.items)
    ? data.items
    : Array.isArray(data.steps)
      ? data.steps
      : [];

  const technologies = Array.isArray(data.technologies)
    ? data.technologies
    : [];

  const videoUrl = data.videoUrl || data.embedUrl || '';

  const hasContent =
    description ||
    images.length ||
    items.length ||
    technologies.length ||
    videoUrl;

  if (!hasContent) return null;

  return (
    <div>
      {title && (
        <h4 className="mb-2 text-sm font-bold text-zinc-900">{title}</h4>
      )}

      {description && (
        <p className="whitespace-pre-line text-sm leading-7 text-zinc-600">
          {description}
        </p>
      )}

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((image, index) => {
            const imageUrl =
              typeof image === 'string' ? image : image?.url;

            if (!imageUrl) return null;

            return (
              <figure key={`${imageUrl}-${index}`}>
                <img
                  src={imageUrl}
                  alt={
                    typeof image === 'string'
                      ? title || 'Campaign visual'
                      : image?.caption || title || 'Campaign visual'
                  }
                  loading="lazy"
                  className="max-h-72 w-full rounded-xl border border-zinc-200 object-cover"
                />
                {typeof image !== 'string' && image?.caption && (
                  <figcaption className="mt-2 text-xs text-zinc-500">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => (
            <div
              key={item._id || item.title || index}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              {item.title && (
                <p className="text-sm font-semibold text-zinc-800">
                  {item.title}
                </p>
              )}
              {(item.description || item.body) && (
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  {item.description || item.body}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {technologies.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {technologies.map((technology, index) => (
            <span
              key={`${technology}-${index}`}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600"
            >
              {typeof technology === 'string'
                ? technology
                : technology.name || technology.title}
            </span>
          ))}
        </div>
      )}

      {videoUrl && (
        <a
          href={videoUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
        >
          View campaign video
          <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

export default function PortfolioPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'all';

  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [lightbox, setLightbox] = useState(null);
  const [videoModal, setVideoModal] = useState(null);

  const [showAllVideos, setShowAllVideos] = useState(false);
  const [visibleVideoCount, setVisibleVideoCount] = useState(6);

  const [showAllGb, setShowAllGb] = useState(false);
  const [visibleGbCount, setVisibleGbCount] = useState(8);

  const [selectedClient, setSelectedClient] = useState('');
  const [expandedCampaign, setExpandedCampaign] = useState(null);

  useEffect(() => {
    document.title = 'Portfolio | Swapno Tech — Selected Work & Case Studies';
  }, []);

  // Load categories.
  useEffect(() => {
    let mounted = true;

    api
      .getCategories()
      .then((res) => {
        if (mounted) {
          setCategories(
            (res.categories || []).filter(
              (category) => category.slug !== 'marketing'
            )
          );
        }
      })
      .catch(() => {
        if (mounted) setCategories([]);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Load projects.
  useEffect(() => {
    let mounted = true;

    setLoading(true);
    setError('');
    setShowAllVideos(false);
    setShowAllGb(false);
    setExpandedCampaign(null);

    api
      .getPortfolio({
        category: activeCategory,
        search: search.trim(),
      })
      .then((res) => {
        if (mounted) {
          setProjects(res.projects || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setProjects([]);
          setError(err.message || 'Unable to load portfolio projects.');
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [activeCategory, search]);

  useEffect(() => {
    const updateCount = () => {
      setVisibleVideoCount(window.innerWidth >= 1024 ? 6 : 4);
    };

    updateCount();
    window.addEventListener('resize', updateCount);

    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const activeCategoryObj = useMemo(
    () => categories.find((category) => category.slug === activeCategory),
    [categories, activeCategory]
  );

  const marketingProjects = useMemo(
    () => projects.filter(isMarketingProject),
    [projects]
  );

  const marketingClients = useMemo(
    () =>
      [
        ...new Set(
          marketingProjects
            .map((project) => project.client?.trim())
            .filter(Boolean)
        ),
      ].sort((a, b) => a.localeCompare(b)),
    [marketingProjects]
  );

  useEffect(() => {
    if (!marketingClients.length) {
      setSelectedClient('');
      return;
    }

    if (!marketingClients.includes(selectedClient)) {
      setSelectedClient(marketingClients[0]);
    }
  }, [marketingClients, selectedClient]);

  const filteredMarketingProjects = useMemo(
    () =>
      marketingProjects.filter(
        (project) => project.client?.trim() === selectedClient
      ),
    [marketingProjects, selectedClient]
  );

  const allMarketingGraphProjects = useMemo(
    () =>
      marketingProjects.filter(
        (project) => getCampaignChartData(project).length > 0
      ),
    [marketingProjects]
  );

  const agencyGrowth = useMemo(
    () => getAgencyGrowthData(marketingProjects),
    [marketingProjects]
  );

  const handleCategoryChange = (slug) => {
    setSelectedClient('');
    setExpandedCampaign(null);

    if (slug === 'all') {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      setSearchParams(nextParams);
    } else {
      setSearchParams({ category: slug });
    }
  };

  const handleCardClick = (project) => {
    const projectIndex = projects.findIndex(
      (item) => item._id === project._id
    );

    if (projectIndex >= 0) {
      setLightbox({ projects, index: projectIndex });
    }
  };

  const handleVideoPlay = (project) => {
    setVideoModal(project);
  };

  const isAllCategory = activeCategory === 'all';
  const isMarketingCategory = activeCategory === MARKETING_CATEGORY_SLUG;
  const isGraphicsOrBranding =
    activeCategory === 'graphics' || activeCategory === 'branding';

  const graphicsProjects = projects.filter(
    (project) =>
      project.category?.slug === 'graphics' ||
      project.category?.slug === 'branding'
  );

  const videoProjects = projects.filter(isVideoProject);

  const otherProjects = projects.filter(
    (project) =>
      project.category?.slug !== 'graphics' &&
      project.category?.slug !== 'branding' &&
      project.category?.slug !== 'video' &&
      !isMarketingProject(project)
  );

  return (
    <div className="min-h-screen bg-zinc-50/60 pb-24 pt-16 sm:pt-32">
      {/* Hero Header */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-orange">
            <Sparkles className="h-3.5 w-3.5" />
            Selected Work
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
            Digital products &amp; brands built to{' '}
            <span className="text-brand-orange">perform.</span>
          </h1>

          <p className="mt-3 text-base leading-relaxed text-zinc-500 sm:text-lg">
            {activeCategoryObj?.description ||
              'Explore our case studies across web development, e-commerce, UI/UX design, branding, and growth marketing.'}
          </p>
        </motion.div>

        {/* Category Filters + Search */}
        <div className="mt-10 flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Portfolio categories"
          >
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                isAllCategory
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 hover:text-zinc-950'
              }`}
            >
              All Projects
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                onClick={() => handleCategoryChange(category.slug)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  activeCategory === category.slug
                    ? 'bg-zinc-950 text-white shadow-sm'
                    : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects or tech..."
              className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
            />
          </div>
        </div>
      </section>

      {/* Portfolio Content */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {[1, 2, 3, 4].map((number) => (
              <div
                key={number}
                className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5"
              >
                <div className="h-5 w-2/3 rounded bg-zinc-200" />
                <div className="mt-6 h-48 rounded-xl bg-zinc-200" />
                <div className="mt-5 h-4 w-1/3 rounded bg-zinc-100" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* MARKETING & CAMPAIGN CATEGORY */}
            {isMarketingCategory && (
              <div className="space-y-10">
                {/* Marketing Hero */}
                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#080e19] p-6 sm:p-8 lg:p-5">
                  <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-orange-500/10 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

                  <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">
                        <Target className="h-4 w-4" />
                        Performance Marketing
                      </span>             
                    </div>
                     
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-300">
                      <BarChart3 className="h-4 w-4 text-orange-400" />
                      {marketingProjects.length} Campaign Projects
                    </div>            
                  </div>    
                </div>

                {/* Overall Agency Growth */}
                {agencyGrowth ? (
                  <AgencyGrowthChart
                    data={agencyGrowth.data}
                    metric={agencyGrowth.metric}
                  />
                ) : (
                  <section className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
                    <div className="flex min-h-64 items-center justify-center rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_8px_35px_rgba(24,24,27,0.045)]">
                      <div className="text-center">
                        <TrendingUp className="mx-auto h-9 w-9 text-orange-400" />
                        <p className="mt-3 text-sm font-semibold text-zinc-700">
                          Agency growth graph will appear here
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          Compatible campaign chart data is required.
                        </p>
                      </div>
                    </div>

                    <div className="relative flex flex-col justify-center overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_8px_35px_rgba(24,24,27,0.045)] sm:p-8">
                      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-100/70 blur-3xl" />

                      <div className="relative">
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
                          <TrendingUp className="h-3.5 w-3.5" />
                          Agency Overview
                        </div>

                        <h3 className="mt-5 text-3xl font-bold tracking-tight text-zinc-950">
                          Overall Agency
                          <span className="block text-brand-orange">Growth.</span>
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-zinc-500">
                          The combined agency growth chart will appear when all
                          campaign projects have compatible performance metrics
                          and matching time labels.
                        </p>

                        <div className="mt-6 border-t border-zinc-100 pt-5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Tracking Metric
                          </p>
                          <p className="mt-1 text-sm font-semibold text-zinc-700">
                            Waiting for compatible campaign data
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Selected Client Campaigns */}
                {marketingClients.length > 0 && selectedClient ? (
                  <div>
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-600">
                          Client Campaigns
                        </span>

                        <h3 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                          {selectedClient}
                        </h3>

                        <p className="mt-1 text-sm text-zinc-500">
                          {filteredMarketingProjects.length} campaign
                          {filteredMarketingProjects.length !== 1 ? 's' : ''}{' '}
                          available
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <CalendarDays className="h-4 w-4" />
                        Campaign performance overview
                      </div>
                    </div>

                    {filteredMarketingProjects.length > 0 ? (
                      <div className="space-y-5">
                        {filteredMarketingProjects.map((project, index) => (
                          <CampaignPerformanceCard
                            key={project._id}
                            project={project}
                            index={index}
                            expanded={expandedCampaign === project._id}
                            onToggle={() =>
                              setExpandedCampaign((current) =>
                                current === project._id ? null : project._id
                              )
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        title="No Campaigns Found"
                        description="There are no campaign projects available for this client yet."
                      />
                    )}
                  </div>
                ) : (
                  <EmptyState
                    title="No Marketing Clients Found"
                    description="Published Marketing & Campaign projects with a client name will appear here."
                  />
                )}
              </div>
            )}

            {/* GRAPHICS / BRANDING CATEGORY */}
            {isGraphicsOrBranding &&
              (projects.length > 0 ? (
                <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 lg:gap-8">
                  {projects.map((project, index) => (
                    <GraphicsBrandingCard
                      key={project._id}
                      project={project}
                      index={index}
                      onClick={handleCardClick}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState />
              ))}

            {/* VIDEO CATEGORY */}
            {activeCategory === 'video' &&
              (videoProjects.length > 0 ? (
                <>
                  <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {videoProjects
                      .slice(
                        0,
                        showAllVideos ? undefined : visibleVideoCount
                      )
                      .map((project, index) => (
                        <VideoCard
                          key={project._id}
                          project={project}
                          index={index}
                          onPlay={handleVideoPlay}
                        />
                      ))}
                  </div>

                  {videoProjects.length > visibleVideoCount && (
                    <div className="mt-8 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllVideos((previous) => !previous)}
                        className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-orange"
                      >
                        {showAllVideos ? 'Show Less' : 'View All'}
                        {showAllVideos ? (
                          <ArrowLeft className="h-4 w-4" />
                        ) : (
                          <ArrowRight className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState />
              ))}

            {/* ALL CATEGORY */}
            {isAllCategory && (
              <div className="space-y-16">
                {/* Graphics and Branding */}
                {graphicsProjects.length > 0 && (
                  <div>
                    <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 lg:gap-8">
                      {graphicsProjects
                        .slice(0, showAllGb ? undefined : visibleGbCount)
                        .map((project, index) => (
                          <GraphicsBrandingCard
                            key={project._id}
                            project={project}
                            index={index}
                            onClick={handleCardClick}
                          />
                        ))}
                    </div>

                    {graphicsProjects.length > visibleGbCount && (
                      <div className="mt-8 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setShowAllGb((previous) => !previous)}
                          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-orange"
                        >
                          {showAllGb ? 'Show Less' : 'See More'}
                          {showAllGb ? (
                            <ArrowLeft className="h-4 w-4" />
                          ) : (
                            <ArrowRight className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Video Showcase */}
                {videoProjects.length > 0 && (
                  <div>
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                      {videoProjects
                        .slice(
                          0,
                          showAllVideos ? undefined : visibleVideoCount
                        )
                        .map((project, index) => (
                          <VideoCard
                            key={project._id}
                            project={project}
                            index={index}
                            onPlay={handleVideoPlay}
                          />
                        ))}
                    </div>

                    {videoProjects.length > visibleVideoCount && (
                      <div className="mt-8 flex justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setShowAllVideos((previous) => !previous)
                          }
                          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-orange"
                        >
                          {showAllVideos ? 'Show Less' : 'View All'}
                          {showAllVideos ? (
                            <ArrowLeft className="h-4 w-4" />
                          ) : (
                            <ArrowRight className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Marketing & Campaign Graphs */}
                {marketingProjects.length > 0 && (
                  <section>
                    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-600">
                          Performance Marketing
                        </span>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                          Marketing &amp; Campaign
                        </h2>
                        <p className="mt-2 text-sm text-zinc-500">
                          Explore campaign performance across our clients.
                        </p>
                      </div>

                      <Link
                        to="/portfolio?category=digital-marketing"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 transition hover:text-orange-600"
                      >
                        Explore all campaigns
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {allMarketingGraphProjects.length > 0 ? (
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {allMarketingGraphProjects.map((project, index) => (
                          <MarketingCampaignGraph
                            key={project._id}
                            project={project}
                            index={index}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-10 text-center text-sm text-zinc-500">
                        No campaign graph data is available yet.
                      </p>
                    )}
                  </section>
                )}

                {/* Other Portfolio Categories */}
                {otherProjects.length > 0 && (
                  <div>
                    <motion.div
                      layout
                      className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                    >
                      <AnimatePresence mode="popLayout">
                        {otherProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id}
                            project={project}
                            index={index}
                          />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                )}

                {projects.length === 0 && <EmptyState />}
              </div>
            )}

            {/* OTHER INDIVIDUAL CATEGORIES */}
            {!isAllCategory &&
              !isMarketingCategory &&
              !isGraphicsOrBranding &&
              activeCategory !== 'video' &&
              (projects.length > 0 ? (
                <motion.div
                  layout
                  className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                    {projects.map((project, index) => (
                      <ProjectCard
                        key={project._id}
                        project={project}
                        index={index}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <EmptyState />
              ))}
          
           </>
        )}
      </section>

      {lightbox && (
        <PortfolioLightbox
          projects={lightbox.projects}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}

      {videoModal && (
        <VideoPlayerModal
          project={videoModal}
          onClose={() => setVideoModal(null)}
        />
      )}
    
    </div>
  );
}

function EmptyState({
  title = 'No projects found',
  description = 'There are no published projects in this category yet.',
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
      <FolderOpen className="h-12 w-12 text-zinc-300" />

      <h3 className="mt-4 text-lg font-semibold text-zinc-900">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-zinc-500">
        {description}
      </p>
    </div>
  );
}

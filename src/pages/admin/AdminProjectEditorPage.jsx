
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Upload,
  Eye,
  Save,
  BarChart3,
} from 'lucide-react';
import { api, getAuthToken } from '../../services/api';

const PROJECT_TYPES = [
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'corporate', label: 'Corporate Website' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'landing', label: 'Landing Page' },
  { value: 'uiux', label: 'UI/UX Design' },
  { value: 'branding', label: 'Branding' },
  { value: 'marketing', label: 'Digital Marketing' },
  { value: 'mobile', label: 'Mobile App' },
  { value: 'software', label: 'Custom Software' },
  { value: 'custom', label: 'Custom' },
];

const SECTION_TYPES = [
  { value: 'text', label: 'Text Content' },
  { value: 'image_showcase', label: 'Image Showcase' },
  { value: 'image_gallery', label: 'Image Gallery' },
  { value: 'feature_grid', label: 'Feature Grid' },
  { value: 'statistics', label: 'Statistics / Results' },
  { value: 'tech_showcase', label: 'Technology Showcase' },
  { value: 'website_preview', label: 'Website Preview' },
  { value: 'video_embed', label: 'Video Embed' },
  { value: 'process_timeline', label: 'Process / Timeline' },
  { value: 'custom_cta', label: 'Custom CTA' },
  { value: 'custom_content', label: 'Custom Content' },
];

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm focus:border-brand-orange focus:outline-none';

function createEmptySection(type, order) {
  const id = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const defaults = {
    text: { body: '' },
    custom_content: { body: '' },
    image_showcase: { imageUrl: '', caption: '' },
    image_gallery: { images: [] },
    feature_grid: { items: [{ title: '', description: '' }] },
    statistics: {
      stats: [{ value: '', label: '' }],
      chartEnabled: false,
      chart: {
        type: 'line',
        data: [],
      },
    },
    tech_showcase: { technologies: [] },
    website_preview: { url: '', imageUrl: '' },
    video_embed: { videoUrl: '' },
    process_timeline: {
      steps: [{ step: '01', title: '', description: '' }],
    },
    custom_cta: { label: 'Learn More', url: '' },
  };

  return {
    id,
    type,
    title: '',
    subtitle: '',
    order,
    data: defaults[type] || {},
  };
}

// Convert old chartData structure to the new chart.data structure.
function normalizeProjectSections(sections = []) {
  if (!Array.isArray(sections)) return [];

  return sections.map((section) => {
    if (section.type !== 'statistics') return section;

    const data = section.data || {};

    const oldChartData = Array.isArray(data.chartData)
      ? data.chartData
      : [];

    const newChartData = Array.isArray(data.chart?.data)
      ? data.chart.data
      : oldChartData;

    return {
      ...section,
      data: {
        ...data,
        stats: Array.isArray(data.stats) ? data.stats : [],
        chartEnabled:
          typeof data.chartEnabled === 'boolean'
            ? data.chartEnabled
            : newChartData.length > 0,
        chart: {
          ...(data.chart || {}),
          type: data.chart?.type || 'line',
          data: newChartData,
        },
      },
    };
  });
}

export default function AdminProjectEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [newSectionType, setNewSectionType] = useState('text');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: '',
    projectType: 'custom',
    coverImage: { url: '', publicId: '' },
    shortDescription: '',
    overview: '',
    client: '',
    year: new Date().getFullYear(),
    technologiesText: '',
    tagsText: '',
    liveUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    status: 'draft',
    featured: false,
    seo: {
      metaTitle: '',
      metaDescription: '',
    },
    sections: [],
  });

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }

    api
      .getCategories()
      .then((res) => {
        const cats = res.categories || [];
        setCategories(cats);

        if (!isEdit && cats.length > 0) {
          setForm((prev) => ({
            ...prev,
            category: prev.category || cats[0]._id,
          }));
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load categories.');
      });

    if (isEdit) {
      api
        .getAdminProjectById(id)
        .then((res) => {
          const p = res.project;

          setForm({
            title: p.title || '',
            slug: p.slug || '',
            category: p.category?._id || p.category || '',
            projectType: p.projectType || 'custom',
            coverImage: p.coverImage || {
              url: '',
              publicId: '',
            },
            shortDescription: p.shortDescription || '',
            overview: p.overview || '',
            client: p.client || '',
            year: p.year || new Date().getFullYear(),
            technologiesText: (p.technologies || []).join(', '),
            tagsText: (p.tags || []).join(', '),
            liveUrl: p.liveUrl || '',
            ctaLabel: p.ctaLabel || '',
            ctaUrl: p.ctaUrl || '',
            status: p.status || 'draft',
            featured: Boolean(p.featured),
            seo: {
              metaTitle: p.seo?.metaTitle || '',
              metaDescription: p.seo?.metaDescription || '',
            },
            sections: normalizeProjectSections(p.sections || []),
          });

          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [id, isEdit, navigate]);

  const handleCoverUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;

    setUploading(true);
    setError('');

    try {
      const res = await api.uploadImages(files);

      if (res.images?.[0]) {
        setForm((prev) => ({
          ...prev,
          coverImage: res.images[0],
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (secIndex, files) => {
    if (!files?.length) return;

    setUploading(true);
    setError('');

    try {
      const res = await api.uploadImages(files);

      setForm((prev) => {
        const next = [...prev.sections];
        const currentSection = next[secIndex];

        if (!currentSection) return prev;

        const existing = currentSection.data?.images || [];

        next[secIndex] = {
          ...currentSection,
          data: {
            ...currentSection.data,
            images: [...existing, ...(res.images || [])],
          },
        };

        return {
          ...prev,
          sections: next,
        };
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        createEmptySection(
          newSectionType,
          prev.sections.length + 1
        ),
      ],
    }));
  };

  const updateSection = (idx, patch) => {
    setForm((prev) => {
      const next = [...prev.sections];

      next[idx] = {
        ...next[idx],
        ...patch,
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const updateSectionData = (idx, dataPatch) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[idx];

      if (!section) return prev;

      next[idx] = {
        ...section,
        data: {
          ...(section.data || {}),
          ...dataPatch,
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const updateStatistic = (sectionIndex, statIndex, field, value) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const stats = [...(section.data?.stats || [])];

      stats[statIndex] = {
        ...stats[statIndex],
        [field]: value,
      };

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          stats,
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const addStatistic = (sectionIndex) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const stats = [
        ...(section.data?.stats || []),
        {
          value: '',
          label: '',
        },
      ];

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          stats,
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const removeStatistic = (sectionIndex, statIndex) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const stats = (section.data?.stats || []).filter(
        (_, index) => index !== statIndex
      );

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          stats,
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const updateChartPoint = (
    sectionIndex,
    pointIndex,
    field,
    value
  ) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const chartData = [
        ...(section.data?.chart?.data || []),
      ];

      chartData[pointIndex] = {
        ...chartData[pointIndex],
        [field]: field === 'value' ? value : value,
      };

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          chart: {
            ...(section.data?.chart || {}),
            type: 'line',
            data: chartData,
          },
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const addChartPoint = (sectionIndex) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const chartData = [
        ...(section.data?.chart?.data || []),
        {
          label: '',
          value: '',
        },
      ];

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          chartEnabled: true,
          chart: {
            ...(section.data?.chart || {}),
            type: 'line',
            data: chartData,
          },
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const removeChartPoint = (sectionIndex, pointIndex) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const section = next[sectionIndex];

      if (!section) return prev;

      const chartData = (
        section.data?.chart?.data || []
      ).filter((_, index) => index !== pointIndex);

      next[sectionIndex] = {
        ...section,
        data: {
          ...section.data,
          chart: {
            ...(section.data?.chart || {}),
            type: 'line',
            data: chartData,
          },
        },
      };

      return {
        ...prev,
        sections: next,
      };
    });
  };

  const moveSection = (idx, dir) => {
    setForm((prev) => {
      const next = [...prev.sections];
      const target = idx + dir;

      if (target < 0 || target >= next.length) return prev;

      [next[idx], next[target]] = [
        next[target],
        next[idx],
      ];

      return {
        ...prev,
        sections: next.map((section, index) => ({
          ...section,
          order: index + 1,
        })),
      };
    });
  };

  const removeSection = (idx) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections
        .filter((_, index) => index !== idx)
        .map((section, index) => ({
          ...section,
          order: index + 1,
        })),
    }));
  };

  const handleSave = async (targetStatus) => {
    setSaving(true);
    setError('');

    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        category: form.category,
        projectType: form.projectType,
        coverImage: form.coverImage,
        shortDescription: form.shortDescription,
        overview: form.overview,
        client: form.client,
        year: Number(form.year) || new Date().getFullYear(),

        technologies: form.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),

        tags: form.tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),

        liveUrl: form.liveUrl,
        ctaLabel: form.ctaLabel,
        ctaUrl: form.ctaUrl,
        status: targetStatus || form.status,
        featured: form.featured,
        seo: form.seo,

        sections: form.sections.map((section, index) => {
          const normalizedSection = {
            ...section,
            order: index + 1,
          };

          if (section.type === 'statistics') {
            const data = section.data || {};

            return {
              ...normalizedSection,
              data: {
                ...data,
                stats: Array.isArray(data.stats)
                  ? data.stats
                  : [],
                chartEnabled: Boolean(data.chartEnabled),
                chart: {
                  ...(data.chart || {}),
                  type: 'line',
                  data: Array.isArray(data.chart?.data)
                    ? data.chart.data.map((point) => ({
                        label: String(point.label || '').trim(),
                        value:
                          point.value === '' ||
                          point.value === null ||
                          point.value === undefined
                            ? ''
                            : Number(point.value),
                      }))
                    : [],
                },
              },
            };
          }

          return normalizedSection;
        }),
      };

      if (isEdit) {
        await api.updateProject(id, payload);
        navigate('/admin/portfolio');
      } else {
        await api.createProject(payload);
        navigate('/admin/portfolio');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
        Loading project editor...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin/portfolio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            {isEdit && (
              <Link
                to={`/admin/portfolio/preview/${id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Link>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-orange-hover disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Publish Project'}
            </button>
          </div>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold text-zinc-950">
          {isEdit
            ? 'Edit Portfolio Project'
            : 'Create Portfolio Project'}
        </h1>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 space-y-8">
          {/* Core Details */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-950">
              Project Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Slug (auto if empty)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm({ ...form, slug: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Case Study Layout Type
                </label>
                <select
                  value={form.projectType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      projectType: e.target.value,
                    })
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Client
                </label>
                <input
                  type="text"
                  value={form.client}
                  onChange={(e) =>
                    setForm({ ...form, client: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Year
                </label>
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) =>
                    setForm({ ...form, year: e.target.value })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-semibold uppercase text-zinc-500">
                Short Description *
              </label>
              <textarea
                rows={2}
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm({
                    ...form,
                    shortDescription: e.target.value,
                  })
                }
                className={`${inputClass} mt-1.5`}
              />
            </div>

            <div className="mt-5">
              <label className="block text-xs font-semibold uppercase text-zinc-500">
                Project Overview
              </label>
              <textarea
                rows={4}
                value={form.overview}
                onChange={(e) =>
                  setForm({ ...form, overview: e.target.value })
                }
                className={`${inputClass} mt-1.5`}
              />
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      technologiesText: e.target.value,
                    })
                  }
                  placeholder="React, Node.js, MongoDB, Tailwind CSS"
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-500">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tagsText: e.target.value,
                    })
                  }
                  placeholder="E-commerce, Storefront"
                  className={`${inputClass} mt-1.5`}
                />
              </div>
            </div>

            <label className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({
                    ...form,
                    featured: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-zinc-300 text-brand-orange focus:ring-brand-orange"
              />
              Feature this project on homepage &amp; top of portfolio
            </label>
          </section>

          {/* Cover Image */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-950">
              Cover Image
            </h2>

            <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              {form.coverImage?.url && (
                <img
                  src={form.coverImage.url}
                  alt="Cover preview"
                  className="h-32 w-52 rounded-xl border border-zinc-200 object-cover"
                />
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100">
                <Upload className="h-4 w-4" />
                {uploading
                  ? 'Uploading...'
                  : form.coverImage?.url
                    ? 'Replace Cover Image'
                    : 'Upload Cover Image'}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          {/* Flexible Content Builder */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-zinc-950">
                  Dynamic Content Sections
                </h2>
                <p className="text-xs text-zinc-500">
                  Add, edit, and reorder sections tailored to this
                  project&apos;s category.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={newSectionType}
                  onChange={(e) =>
                    setNewSectionType(e.target.value)
                  }
                  className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                >
                  {SECTION_TYPES.map((sectionType) => (
                    <option
                      key={sectionType.value}
                      value={sectionType.value}
                    >
                      {sectionType.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-orange"
                >
                  <Plus className="h-4 w-4" />
                  Add Section
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {form.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-brand-orange ring-1 ring-zinc-200">
                      {sec.type.replace('_', ' ')}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="rounded-lg bg-white p-1.5 text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
                        aria-label="Move section up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="rounded-lg bg-white p-1.5 text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
                        aria-label="Move section down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeSection(idx)}
                        className="rounded-lg bg-white p-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                        aria-label="Remove section"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={sec.title || ''}
                      onChange={(e) =>
                        updateSection(idx, {
                          title: e.target.value,
                        })
                      }
                      placeholder="Section Title"
                      className={inputClass}
                    />

                    <input
                      type="text"
                      value={sec.subtitle || ''}
                      onChange={(e) =>
                        updateSection(idx, {
                          subtitle: e.target.value,
                        })
                      }
                      placeholder="Section Subtitle (optional)"
                      className={inputClass}
                    />
                  </div>

                  {/* Text Content */}
                  {(sec.type === 'text' ||
                    sec.type === 'custom_content') && (
                    <textarea
                      rows={4}
                      value={sec.data?.body || ''}
                      onChange={(e) =>
                        updateSectionData(idx, {
                          body: e.target.value,
                        })
                      }
                      placeholder="Section body content..."
                      className={`${inputClass} mt-3`}
                    />
                  )}

                  {/* Image Gallery */}
                  {sec.type === 'image_gallery' && (
                    <div className="mt-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Gallery Images

                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) =>
                            handleGalleryUpload(idx, e.target.files)
                          }
                          className="hidden"
                        />
                      </label>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {(sec.data?.images || []).map((img, i) => (
                          <img
                            key={i}
                            src={img.url || img}
                            alt=""
                            className="h-16 w-24 rounded-lg border border-zinc-200 object-cover"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Video Embed */}
                  {sec.type === 'video_embed' && (
                    <input
                      type="url"
                      value={sec.data?.videoUrl || ''}
                      onChange={(e) =>
                        updateSectionData(idx, {
                          videoUrl: e.target.value,
                        })
                      }
                      placeholder="Embed URL (e.g., https://www.youtube.com/embed/...)"
                      className={`${inputClass} mt-3`}
                    />
                  )}

                  {/* Custom CTA */}
                  {sec.type === 'custom_cta' && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={sec.data?.label || ''}
                        onChange={(e) =>
                          updateSectionData(idx, {
                            label: e.target.value,
                          })
                        }
                        placeholder="CTA Button Label"
                        className={inputClass}
                      />

                      <input
                        type="url"
                        value={sec.data?.url || ''}
                        onChange={(e) =>
                          updateSectionData(idx, {
                            url: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                  )}

                  {/* Statistics / Marketing Results */}
                  {sec.type === 'statistics' && (
                    <div className="mt-5 space-y-6">
                      {/* Metrics */}
                      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-zinc-900">
                              Performance Metrics
                            </h3>
                            <p className="mt-1 text-xs text-zinc-500">
                              Add campaign results such as ROAS,
                              reach, clicks, conversions, etc.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => addStatistic(idx)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-orange"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Metric
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {(sec.data?.stats || []).map(
                            (stat, statIndex) => (
                              <div
                                key={statIndex}
                                className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 sm:flex-row sm:items-center"
                              >
                                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                                  <input
                                    type="text"
                                    value={stat.value ?? ''}
                                    onChange={(e) =>
                                      updateStatistic(
                                        idx,
                                        statIndex,
                                        'value',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Value (e.g. 4.5x, 250%, 50K)"
                                    className={inputClass}
                                  />

                                  <input
                                    type="text"
                                    value={stat.label || ''}
                                    onChange={(e) =>
                                      updateStatistic(
                                        idx,
                                        statIndex,
                                        'label',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Metric label (e.g. ROAS)"
                                    className={inputClass}
                                  />
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeStatistic(idx, statIndex)
                                  }
                                  className="self-end rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 sm:self-auto"
                                  aria-label="Remove metric"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            )
                          )}

                          {(sec.data?.stats || []).length === 0 && (
                            <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-400">
                              No metrics added yet.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Line Graph */}
                      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-orange-50 p-2 text-brand-orange">
                              <BarChart3 className="h-5 w-5" />
                            </div>

                            <div>
                              <h3 className="font-bold text-zinc-900">
                                Campaign Performance Graph
                              </h3>
                              <p className="mt-1 text-xs text-zinc-500">
                                Add actual campaign performance
                                values over time.
                              </p>
                            </div>
                          </div>

                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-700">
                            <input
                              type="checkbox"
                              checked={Boolean(sec.data?.chartEnabled)}
                              onChange={(e) =>
                                updateSectionData(idx, {
                                  chartEnabled: e.target.checked,
                                })
                              }
                              className="h-4 w-4 rounded border-zinc-300 text-brand-orange focus:ring-brand-orange"
                            />
                            Enable Graph
                          </label>
                        </div>

                        {sec.data?.chartEnabled && (
                          <div className="mt-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <h4 className="text-sm font-semibold text-zinc-800">
                                  Graph Data Points
                                </h4>
                                <p className="mt-1 text-xs text-zinc-500">
                                  Each point needs a label and a
                                  numeric value.
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => addChartPoint(idx)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-orange"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Add Data Point
                              </button>
                            </div>

                            <div className="mt-4 space-y-3">
                              {(
                                sec.data?.chart?.data || []
                              ).map((point, pointIndex) => (
                                <div
                                  key={pointIndex}
                                  className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 sm:flex-row sm:items-center"
                                >
                                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      value={point.label || ''}
                                      onChange={(e) =>
                                        updateChartPoint(
                                          idx,
                                          pointIndex,
                                          'label',
                                          e.target.value
                                        )
                                      }
                                      placeholder="Label (e.g. Week 1, Jan)"
                                      className={inputClass}
                                    />

                                    <input
                                      type="number"
                                      step="any"
                                      value={point.value ?? ''}
                                      onChange={(e) =>
                                        updateChartPoint(
                                          idx,
                                          pointIndex,
                                          'value',
                                          e.target.value
                                        )
                                      }
                                      placeholder="Numeric value (e.g. 120)"
                                      className={inputClass}
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeChartPoint(
                                        idx,
                                        pointIndex
                                      )
                                    }
                                    className="self-end rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 sm:self-auto"
                                    aria-label="Remove chart data point"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}

                              {(
                                sec.data?.chart?.data || []
                              ).length === 0 && (
                                <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-400">
                                  No graph data added yet. Click
                                  &quot;Add Data Point&quot; to begin.
                                </p>
                              )}
                            </div>

                            <p className="mt-4 rounded-lg bg-orange-50 px-3 py-2.5 text-xs leading-relaxed text-orange-800">
                              <strong>Note:</strong> Only enter
                              genuine campaign performance data.
                              The graph will be displayed on the
                              public project page when it has valid
                              data points.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* CTA & SEO */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-950">
              CTA &amp; SEO Metadata
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) =>
                  setForm({
                    ...form,
                    liveUrl: e.target.value,
                  })
                }
                placeholder="Live Website URL (optional)"
                className={inputClass}
              />

              <input
                type="text"
                value={form.ctaLabel}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ctaLabel: e.target.value,
                  })
                }
                placeholder="Custom CTA Label (optional)"
                className={inputClass}
              />

              <input
                type="url"
                value={form.ctaUrl}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ctaUrl: e.target.value,
                  })
                }
                placeholder="Custom CTA URL (optional)"
                className={inputClass}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={form.seo.metaTitle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seo: {
                      ...form.seo,
                      metaTitle: e.target.value,
                    },
                  })
                }
                placeholder="SEO Meta Title (optional)"
                className={inputClass}
              />

              <input
                type="text"
                value={form.seo.metaDescription}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seo: {
                      ...form.seo,
                      metaDescription: e.target.value,
                    },
                  })
                }
                placeholder="SEO Meta Description (optional)"
                className={inputClass}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  FolderKanban,
  LogOut,
  CheckCircle,
  FileEdit,
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from '../../services/api';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProjects: 0,
    publishedProjects: 0,
    draftProjects: 0,
    totalCategories: 0,
  });
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, listRes, catRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminPortfolio({ search, category: categoryFilter, status: statusFilter }),
        api.getCategories(),
      ]);
      setStats(statsRes);
      setProjects(listRes.projects || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAuthToken('');
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, navigate]);

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchAll();
  }, [fetchAll, navigate]);

  const handleToggleStatus = async (project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await api.updateProjectStatus(project._id, nextStatus);
      setFeedback(`"${project.title}" marked as ${nextStatus}.`);
      fetchAll();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    try {
      await api.deleteProject(project._id);
      setFeedback(`Deleted "${project.title}".`);
      fetchAll();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleLogout = () => {
    setAuthToken('');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-zinc-50 pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">Portfolio Admin</h1>
            <p className="mt-1 text-sm text-zinc-500">Manage case studies, categories, and publishing status.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              <FolderKanban className="h-4 w-4" /> Categories
            </Link>
            <Link
              to="/admin/portfolio/new"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-orange-hover"
            >
              <Plus className="h-4 w-4" /> Add Project
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-zinc-100"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Projects', value: stats.totalProjects },
            { label: 'Published', value: stats.publishedProjects },
            { label: 'Drafts', value: stats.draftProjects },
            { label: 'Categories', value: stats.totalCategories },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{s.label}</div>
              <div className="mt-2 text-3xl font-extrabold text-zinc-950">{s.value}</div>
            </div>
          ))}
        </div>

        {feedback && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-zinc-200 py-2 pl-10 pr-4 text-sm focus:border-brand-orange focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm text-zinc-700 focus:border-brand-orange focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm text-zinc-700 focus:border-brand-orange focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-zinc-400">
                      Loading projects...
                    </td>
                  </tr>
                ) : projects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-zinc-400">
                      No projects found.
                    </td>
                  </tr>
                ) : (
                  projects.map((p) => (
                    <tr key={p._id} className="hover:bg-zinc-50/80">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-200">
                            {p.coverImage?.url && (
                              <img src={p.coverImage.url} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-zinc-950">{p.title}</div>
                            <div className="text-xs text-zinc-400">/{p.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-zinc-700">{p.category?.name || '—'}</td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(p)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            p.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                          }`}
                        >
                          {p.status === 'published' ? (
                            <CheckCircle className="h-3.5 w-3.5" />
                          ) : (
                            <FileEdit className="h-3.5 w-3.5" />
                          )}
                          {p.status}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-zinc-500">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/portfolio/preview/${p._id}`}
                            title="Preview"
                            className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/admin/portfolio/edit/${p._id}`}
                            title="Edit"
                            className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            title="Delete"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


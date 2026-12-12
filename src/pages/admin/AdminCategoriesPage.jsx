import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit3, Check, X } from 'lucide-react';
import { api, getAuthToken } from '../../services/api';

export default function AdminCategoriesPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadCategories = () => {
    api
      .getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch((err) => setFeedback({ type: 'error', text: err.message }));
  };

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    loadCategories();
  }, [navigate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.createCategory({ name, description });
      setName('');
      setDescription('');
      setFeedback({ type: 'success', text: 'Category created.' });
      loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleUpdate = async (id) => {
    try {
      await api.updateCategory(id, { name: editName, description: editDesc });
      setEditingId(null);
      setFeedback({ type: 'success', text: 'Category updated.' });
      loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id, catName) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    try {
      await api.deleteCategory(id);
      setFeedback({ type: 'success', text: 'Category deleted.' });
      loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 pt-28 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/admin/portfolio"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Portfolio Dashboard
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold text-zinc-950">Manage Categories</h1>

        {feedback.text && (
          <div
            className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
              feedback.type === 'error'
                ? 'border border-red-200 bg-red-50 text-red-700'
                : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleCreate} className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-zinc-950">Add New Category</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name (e.g., E-commerce)"
              className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-orange"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        </form>

        <div className="mt-8 space-y-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              {editingId === cat._id ? (
                <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description"
                    className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(cat._id)}
                      className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg bg-zinc-200 p-2 text-zinc-700 hover:bg-zinc-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-zinc-950">{cat.name}</h3>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-500">
                        /{cat.slug}
                      </span>
                    </div>
                    {cat.description && <p className="mt-1 text-sm text-zinc-500">{cat.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(cat._id);
                        setEditName(cat.name);
                        setEditDesc(cat.description || '');
                      }}
                      className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat._id, cat.name)}
                      className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

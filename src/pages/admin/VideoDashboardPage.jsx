
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle,
  FileEdit,
  Eye,
  X,
  Youtube,
  Video,
} from 'lucide-react';
import { api, getAuthToken } from '../../services/api';

const getVideoSection = (project) => {
  return project.sections?.find(
    (section) =>
      section.type === 'video_embed' &&
      section.data?.videoUrl
  );
};

const isVideoProject = (project) => {
  return Boolean(getVideoSection(project)) ||
    project.projectType === 'video';
};

const getVideoUrl = (project) => {
  const videoSection = getVideoSection(project);

  return (
    videoSection?.data?.videoUrl ||
    project.liveUrl ||
    project.ctaUrl ||
    ''
  );
};

const isYoutubeUrl = (url = '') => {
  return /(?:youtube\.com|youtu\.be)/i.test(url);
};

export default function VideoDashboardPage() {
  const navigate = useNavigate();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState('youtube');
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    videoUrl: '',
    status: 'draft',
  });

  // Fetch all video projects
  const fetchVideos = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await api.getAdminPortfolio({
        status: 'all',
      });

      const projects = res.projects || [];

      const videoProjects = projects.filter(isVideoProject);

      setVideos(videoProjects);
    } catch (err) {
      setError(err.message || 'Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }

    fetchVideos();
  }, [navigate]);

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      videoUrl: '',
      status: 'draft',
    });

    setEditingId(null);
    setFormType('youtube');
    setFormOpen(false);
  };

  // Open create form
  const openCreateForm = () => {
    setError('');
    setEditingId(null);

    setFormData({
      title: '',
      videoUrl: '',
      status: 'draft',
    });

    setFormType('youtube');
    setFormOpen(true);
  };

  // Open edit form
  const openEditForm = (project) => {
    const videoUrl = getVideoUrl(project);

    setEditingId(project._id);
    setFormType(isYoutubeUrl(videoUrl) ? 'youtube' : 'upload');

    setFormData({
      title: project.title || '',
      videoUrl,
      status: project.status || 'draft',
    });

    setError('');
    setFormOpen(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save video
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!editingId) {
      setError(
        'Creating a new video is not connected yet. Please use the existing Add Project workflow.'
      );
      return;
    }

    if (!formData.videoUrl.trim()) {
      setError('Please provide a video URL.');
      return;
    }

    try {
      const existingProject = videos.find(
        (video) => video._id === editingId
      );

      if (!existingProject) {
        throw new Error('Video project not found.');
      }

      const existingSections = existingProject.sections || [];

      const videoSectionIndex = existingSections.findIndex(
        (section) => section.type === 'video_embed'
      );

      const updatedVideoSection = {
        ...(videoSectionIndex >= 0
          ? existingSections[videoSectionIndex]
          : {}),
        type: 'video_embed',
        title: formData.title || existingProject.title || 'Video',
        data: {
          ...(videoSectionIndex >= 0
            ? existingSections[videoSectionIndex].data
            : {}),
          videoUrl: formData.videoUrl.trim(),
        },
      };

      const updatedSections =
        videoSectionIndex >= 0
          ? existingSections.map((section, index) =>
              index === videoSectionIndex
                ? updatedVideoSection
                : section
            )
          : [...existingSections, updatedVideoSection];

      const payload = {
        ...existingProject,
        title: formData.title.trim(),
        sections: updatedSections,
        status: formData.status,
      };

      await api.updateProject(editingId, payload);

      await fetchVideos();

      resetForm();
    } catch (err) {
      setError(err.message || 'Failed to save video');
    }
  };

  // Delete video
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Delete this video permanently?'
    );

    if (!confirmed) return;

    setDeleteId(id);
    setError('');

    try {
      await api.deleteProject(id);

      setVideos((prev) =>
        prev.filter((video) => video._id !== id)
      );
    } catch (err) {
      setError(err.message || 'Failed to delete video');
    } finally {
      setDeleteId(null);
    }
  };

  // Update publish status
  const handleStatusChange = async (project) => {
    const newStatus =
      project.status === 'published' ? 'draft' : 'published';

    try {
      await api.updateProject(project._id, {
        ...project,
        status: newStatus,
      });

      setVideos((prev) =>
        prev.map((video) =>
          video._id === project._id
            ? { ...video, status: newStatus }
            : video
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Video Dashboard
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Manage your portfolio videos.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={18} />
            Add Video
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-20 text-center text-zinc-400">
            Loading videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-zinc-900 p-12 text-center">
            <Video
              size={42}
              className="mx-auto mb-4 text-zinc-500"
            />

            <h2 className="text-lg font-semibold">
              No videos found
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Videos containing a video_embed section will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-zinc-900 p-4">
                <p className="text-sm text-zinc-400">
                  Total Videos
                </p>
                <p className="mt-2 text-2xl font-bold">
                  {videos.length}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-zinc-900 p-4">
                <p className="text-sm text-zinc-400">
                  Published
                </p>
                <p className="mt-2 text-2xl font-bold text-green-400">
                  {
                    videos.filter(
                      (video) => video.status === 'published'
                    ).length
                  }
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-white/10 bg-zinc-900 p-4 sm:col-span-1">
                <p className="text-sm text-zinc-400">
                  Drafts
                </p>
                <p className="mt-2 text-2xl font-bold text-yellow-400">
                  {
                    videos.filter(
                      (video) => video.status !== 'published'
                    ).length
                  }
                </p>
              </div>
            </div>

            {/* Video List */}
            <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="border-b border-white/10 bg-zinc-800/70">
                    <tr>
                      <th className="px-5 py-4 text-sm font-semibold">
                        Video
                      </th>
                      <th className="px-5 py-4 text-sm font-semibold">
                        Source
                      </th>
                      <th className="px-5 py-4 text-sm font-semibold">
                        Status
                      </th>
                      <th className="px-5 py-4 text-right text-sm font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/10">
                    {videos.map((video) => {
                      const videoUrl = getVideoUrl(video);
                      const youtube = isYoutubeUrl(videoUrl);

                      return (
                        <tr
                          key={video._id}
                          className="transition hover:bg-white/[0.03]"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md bg-zinc-800">
                                {youtube ? (
                                  <Youtube
                                    size={23}
                                    className="text-red-500"
                                  />
                                ) : (
                                  <Video
                                    size={23}
                                    className="text-zinc-400"
                                  />
                                )}
                              </div>

                              <div>
                                <p className="font-medium">
                                  {video.title || 'Untitled Video'}
                                </p>

                                <p className="mt-1 max-w-[250px] truncate text-xs text-zinc-500">
                                  {videoUrl || 'No video URL'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-zinc-400">
                            {youtube ? 'YouTube' : 'Uploaded Video'}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                video.status === 'published'
                                  ? 'bg-green-500/10 text-green-400'
                                  : 'bg-yellow-500/10 text-yellow-400'
                              }`}
                            >
                              {video.status || 'draft'}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(video)
                                }
                                title={
                                  video.status === 'published'
                                    ? 'Unpublish'
                                    : 'Publish'
                                }
                                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-green-400"
                              >
                                <CheckCircle size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditForm(video)}
                                title="Edit video"
                                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-orange-400"
                              >
                                <Edit3 size={17} />
                              </button>

                              {videoUrl && (
                                <a
                                  href={videoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="Open source URL"
                                  className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-blue-400"
                                >
                                  <Eye size={17} />
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(video._id)
                                }
                                disabled={deleteId === video._id}
                                title="Delete video"
                                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-red-400 disabled:opacity-50"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Add / Edit Modal */}
        {formOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
            <div className="my-auto w-full max-w-lg rounded-xl border border-white/10 bg-zinc-900 p-6 shadow-2xl">

              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {editingId ? 'Edit Video' : 'Add Video'}
                </h2>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Video Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter video title"
                    className="w-full rounded-lg border border-white/10 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Video Type
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormType('youtube')}
                      className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm ${
                        formType === 'youtube'
                          ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                          : 'border-white/10 bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Youtube size={18} />
                      YouTube
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormType('upload')}
                      className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm ${
                        formType === 'upload'
                          ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                          : 'border-white/10 bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Video size={18} />
                      Uploaded
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {formType === 'youtube'
                      ? 'YouTube Video URL'
                      : 'Uploaded Video URL'}
                  </label>

                  <input
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    required
                    placeholder={
                      formType === 'youtube'
                        ? 'https://youtu.be/...'
                        : 'https://example.com/video.mp4'
                    }
                    className="w-full rounded-lg border border-white/10 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-white/10 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-orange-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={!editingId}
                    className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FileEdit size={16} />
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

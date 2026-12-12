import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, getAuthToken } from '../../services/api';
import PortfolioCaseStudyView from '../../components/portfolio/PortfolioCaseStudyView';

export default function AdminPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    api
      .getAdminProjectById(id)
      .then((res) => {
        setProject(res.project);
        setLoading(false);
      })
      .catch(() => {
        navigate('/admin/portfolio', { replace: true });
      });
  }, [id, navigate]);

  if (loading || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
        Loading preview...
      </div>
    );
  }

  return <PortfolioCaseStudyView project={project} isPreview />;
}

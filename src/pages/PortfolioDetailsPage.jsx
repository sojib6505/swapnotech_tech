import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../services/api';
import PortfolioCaseStudyView from '../components/portfolio/PortfolioCaseStudyView';

export default function PortfolioDetailsPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setNotFound(false);

    api
      .getPortfolioBySlug(slug)
      .then((res) => {
        if (!mounted) return;
        setProject(res.project);
        setRelated(res.related || []);
        setLoading(false);

        const metaTitle = res.project.seo?.metaTitle || `${res.project.title} | Swapno Tech Portfolio`;
        document.title = metaTitle;
        const desc = res.project.seo?.metaDescription || res.project.shortDescription || '';
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', desc);
      })
      .catch(() => {
        if (!mounted) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 pt-32 pb-20">
        <div className="mx-auto max-w-5xl animate-pulse px-4 sm:px-6 lg:px-8">
          <div className="h-6 w-32 rounded bg-zinc-200" />
          <div className="mt-6 h-12 w-3/4 rounded bg-zinc-200" />
          <div className="mt-4 h-6 w-1/2 rounded bg-zinc-200" />
          <div className="mt-10 aspect-[16/9] w-full rounded-3xl bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="text-4xl font-extrabold text-zinc-950">Project Not Found</h1>
        <p className="mt-3 max-w-md text-zinc-600">
          This case study may have been moved or is not currently published.
        </p>
        <Link
          to="/portfolio"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-orange"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Portfolio
        </Link>
      </div>
    );
  }

  return <PortfolioCaseStudyView project={project} related={related} />;
}

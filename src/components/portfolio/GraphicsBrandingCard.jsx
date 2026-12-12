import React from 'react';
import { motion } from 'framer-motion';

export default function GraphicsBrandingCard({ project, index, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="break-inside-avoid group cursor-pointer"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          onClick(project);
        }}
        className="overflow-hidden bg-zinc-100"
      >
        {project.coverImage?.url ? (
          <img
            src={project.coverImage.url}
            alt={project.title}
            className="w-full h-auto object-contain block transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="aspect-[4/5] w-full bg-zinc-200 flex items-center justify-center">
            <span className="text-zinc-400 text-sm font-medium">{project.title}</span>
          </div>
        )}
      </div>
      <h3 className="mt-3 text-lg font-bold text-zinc-950 leading-tight group-hover:text-brand-orange transition-colors">
        {project.title}
      </h3>
    </motion.div>
  );
}
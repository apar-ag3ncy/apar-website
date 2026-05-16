'use client';

import { Project } from '@/components/shared/types';

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
}

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <div
      onClick={onClick}
      className={`group relative rounded-xl overflow-hidden bg-white/[0.02] border border-white/5 transition-all duration-300 hover:border-white/10 hover:shadow-xl ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <span className="absolute top-4 left-4 px-3 py-1 text-xs font-medium tracking-wider uppercase text-white/80 bg-white/10 backdrop-blur-sm rounded-full">
          {project.category}
        </span>
      </div>

      <div className="p-6">
        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white/90 transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-white/50 leading-relaxed mb-4">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-xs text-white/40 border border-white/10 rounded"
            >
              {tag}
            </span>
          ))}
        </div>

        {project.metrics && (
          <div className="flex gap-6 pt-4 border-t border-white/5">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="text-lg font-bold text-white">{metric.value}</div>
                <div className="text-xs text-white/40">{metric.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

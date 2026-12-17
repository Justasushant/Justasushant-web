import React from 'react';
import { PERSONAL_PROJECTS } from '../constants';

const Projects: React.FC = () => {
  return (
    <div className="py-24 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 border-b border-primary/5 pb-8">
          <div>
            <h3 className="text-xs font-bold tracking-[0.3em] uppercase text-primary/30 mb-4">Projects</h3>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight">Things I've Built</h2>
            <p className="text-primary/60 text-sm md:text-base mt-4 max-w-2xl">
              Personal projects, open source on GitHub.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-20">
          {PERSONAL_PROJECTS.map((project) => (
            <div key={project.id} className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center group">
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="relative overflow-hidden rounded-2xl bg-cream-dark aspect-[4/3] shadow-sm transition-all duration-500 group-hover:shadow-2xl"
              >
                <img
                  src={project.imageUrl}
                  alt={`${project.title} screenshots`}
                  title={project.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </a>

              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <h4 className="text-3xl md:text-4xl font-bold">{project.title}</h4>
                  <span className="px-3 py-1 rounded-full bg-primary/5 text-[10px] font-bold text-primary/40">
                    {project.year}
                  </span>
                </div>
                <p className="text-primary/70 text-base md:text-lg leading-relaxed">{project.description}</p>
                <p className="text-primary/50 text-sm md:text-base leading-relaxed">{project.details}</p>
                <div className="flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span key={item} className="px-3 py-1 rounded-full border border-primary/10 text-[10px] font-bold uppercase tracking-widest text-primary/50">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 mt-2">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-full transition-transform hover:scale-[1.05] active:scale-95"
                  >
                    <span>View on GitHub</span>
                    <span className="material-symbols-outlined text-sm">arrow_outward</span>
                  </a>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 border border-primary/15 text-primary text-xs font-bold rounded-full transition-transform hover:scale-[1.05] active:scale-95"
                  >
                    <span>Download</span>
                    <span className="material-symbols-outlined text-sm">download</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;

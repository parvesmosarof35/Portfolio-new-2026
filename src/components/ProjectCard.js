import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink, Monitor, Briefcase, FileCode, Video } from 'lucide-react';
import { Github } from './BrandIcons';

import { optimizeImage } from '@/lib/optimizeImage';

const ProjectCard = ({ project }) => {
  const { title, description, type, category, techStack, liveUrl, githubUrl, imageUrl, videoUrl, status } = project;

  return (
    <div className="group relative flex flex-col rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38]/90 backdrop-blur-md overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-[#0084FF]/12 hover:border-[#0084FF]/45 transition-all duration-500 hover:-translate-y-1">
      {/* Glow Effect behind card on hover */}
      <div className="absolute -inset-px bg-gradient-to-r from-[#0084FF]/0 via-[#0084FF]/0 to-[#041E42]/0 rounded-2xl group-hover:from-[#0084FF]/10 group-hover:to-[#041E42]/10 transition-all duration-700 -z-10" />

      {/* Image container */}
      <Link 
        href={`/project/${project.id}`} 
        className="relative h-48 sm:h-52 w-full overflow-hidden block bg-[#F1F6FC] dark:bg-[#021329]" 
        aria-label={`View details for ${title}`}
        suppressHydrationWarning={true}
      >
        <Image
          src={optimizeImage(imageUrl, 600) || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60"}
          alt={title || 'Project'}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        {/* Subtle overlay on hover */}
        <div className="absolute inset-0 bg-[#041E42]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {/* Project Type */}
          <span className={`flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full shadow-sm ${
            type === 'client'
              ? 'bg-[#041E42]/95 text-white border border-white/15'
              : 'bg-[#0084FF]/95 text-white border border-white/20'
          }`}>
            {type === 'client' ? (
              <>
                <Briefcase size={10} /> Client
              </>
            ) : (
              <>
                <Monitor size={10} /> Personal
              </>
            )}
          </span>

          {/* Project Category */}
          <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#041E42]/90 text-[#041E42] dark:text-white border border-[#DCE8F6] dark:border-[#163B6E] shadow-sm">
            {category}
          </span>

          {/* Video Badge */}
          {videoUrl && (
            <span className="flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full bg-[#006EE6] text-white border border-white/25 shadow-sm">
              <Video size={11} /> Video Demo
            </span>
          )}
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-sm ${
            status === 'Completed'
              ? 'bg-emerald-500 text-white'
              : status === 'In Progress'
              ? 'bg-[#0084FF] text-white'
              : 'bg-slate-600 text-white'
          }`}>
            {status}
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <Link href={`/project/${project.id}`} aria-label={`${title} overview`} className="block group/title" suppressHydrationWarning={true}>
          <h3 className="text-lg font-bold text-[#041E42] dark:text-slate-100 group-hover/title:text-[#0084FF] transition-colors line-clamp-1">
            {title}
          </h3>
        </Link>
        
        <p className="text-sm text-[#526680] dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed flex-1">
          {description}
        </p>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F1F6FC] dark:bg-[#09244A] text-[#1E3A5F] dark:text-slate-200 border border-[#DCE8F6] dark:border-[#163B6E]"
            >
              <FileCode size={10} className="text-[#0084FF]" />
              {tech}
            </span>
          ))}
        </div>

        {/* Action Links */}
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#EDF3FA] dark:border-[#123361] text-xs">
          <Link
            href={`/project/${project.id}`}
            aria-label={`Read case study for ${title}`}
            className="font-bold text-[#006EE6] hover:text-[#0058BD] dark:text-[#38A3FF] dark:hover:text-[#66B8FF] transition-colors shrink-0"
            suppressHydrationWarning={true}
          >
            Case Study
          </Link>
          
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-bold text-[#3B4F6B] dark:text-slate-300 hover:text-[#0084FF] dark:hover:text-[#38A3FF] transition-colors group/link cursor-pointer ml-auto"
              suppressHydrationWarning={true}
            >
              <ExternalLink size={14} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
              Demo
            </a>
          )}
          
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-1.5 font-bold text-[#3B4F6B] dark:text-slate-300 hover:text-[#0084FF] dark:hover:text-[#38A3FF] transition-colors group/link cursor-pointer ${!liveUrl ? 'ml-auto' : ''}`}
              suppressHydrationWarning={true}
            >
              <Github size={14} />
              Code
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;

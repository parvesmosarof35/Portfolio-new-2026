import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Tag,
  Briefcase,
  Monitor,
  CheckCircle,
  FileCode,
} from "lucide-react";
import { Github } from "@/components/BrandIcons";
import ProjectGallery from "@/components/ProjectGallery";
import { getProjectById } from "@/lib/getPublicData";

const ProjectDetails = async ({ params }) => {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white">
          Project Not Found
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          The project you are looking for does not exist or has been removed.
        </p>
        <Link
          href="/projects"
          className="mt-6 flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-purple-650 hover:bg-purple-550 shadow-md transition-all"
        >
          <ArrowLeft size={14} /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-[#021329] text-[#041E42] dark:text-slate-100 transition-colors duration-300 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in text-left">
        {/* Back Button */}
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#526680] dark:text-slate-400 hover:text-[#0084FF] transition-colors group cursor-pointer"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            Back to Projects List
          </Link>
        </div>

        {/* Title & Metadata Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase px-3 py-1 rounded-full border shadow-sm ${
                project.type === "client"
                  ? "bg-[#041E42] text-white border-[#041E42]"
                  : "bg-[#0084FF] text-white border-[#0084FF]"
              }`}
            >
              {project.type === "client" ? (
                <Briefcase size={12} />
              ) : (
                <Monitor size={12} />
              )}
              {project.type} Project
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase px-3 py-1 rounded-full bg-[#F1F6FC] dark:bg-[#09244A] text-[#041E42] dark:text-slate-200 border border-[#DCE8F6] dark:border-[#163B6E] shadow-sm">
              <Tag size={12} className="text-[#0084FF]" />
              {project.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 shadow-sm">
              <CheckCircle size={12} />
              {project.status}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-[#041E42] dark:text-white">
            {project.title}
          </h1>

          <div className="flex flex-wrap gap-4 text-xs text-[#526680] dark:text-slate-400">
            {project.date && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} className="text-[#0084FF]" />
                Release Date: {project.date}
              </span>
            )}
          </div>
        </div>

        {/* Showcase Gallery Component */}
        <ProjectGallery
          images={project.images}
          defaultImageUrl={project.imageUrl}
          title={project.title}
          videoUrl={project.videoUrl}
        />

        {/* Project Body Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pt-4">
          {/* Main Description (Left 2 Columns) */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-extrabold border-b border-[#E2ECF7] dark:border-[#123361] pb-2 text-[#041E42] dark:text-white">
              Project Description &amp; Overview
            </h2>
            <p className="text-sm text-[#3B4F6B] dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {project.description}
            </p>

            <div className="p-5 rounded-2xl bg-[#F7FAFE] dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] space-y-3 shadow-sm">
              <h3 className="font-bold text-xs text-[#041E42] dark:text-slate-200">
                Technical Highlights
              </h3>
              <p className="text-xs text-[#526680] dark:text-slate-300 leading-relaxed">
                This project represents a scalable production solution engineered with modern standards. Major highlights include writing clean semantic layout elements, responsive UI testing across platforms, optimizing assets weight for loading performance, and structuring clear decoupled data management patterns.
              </p>
            </div>
          </div>

          {/* Sidebar Info (Right 1 Column) */}
          <div className="md:col-span-1 space-y-6">
            {/* Tech Stack List */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
              <h3 className="font-extrabold text-xs text-[#041E42] dark:text-slate-200 uppercase tracking-wider">
                Tech Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.techStack &&
                  project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#F1F6FC] dark:bg-[#09244A] text-[#1E3A5F] dark:text-slate-200 border border-[#DCE8F6] dark:border-[#163B6E] shadow-sm"
                    >
                      <FileCode size={11} className="text-[#0084FF]" />
                      {tech}
                    </span>
                  ))}
              </div>
            </div>

            {/* Action Links */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-3">
              <h3 className="font-extrabold text-xs text-[#041E42] dark:text-slate-200 uppercase tracking-wider">
                Project Links
              </h3>
              <div className="flex flex-col gap-2 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] transition-all text-center cursor-pointer shadow-sm shadow-[#0084FF]/25"
                  >
                    <ExternalLink size={13} />
                    View Live Preview
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold text-[#041E42] dark:text-slate-200 hover:text-[#0084FF] bg-[#F7FAFE] hover:bg-[#EFF5FC] dark:bg-[#021329] dark:hover:bg-[#09244A] border border-[#DCE8F6] dark:border-[#123361] transition-all text-center cursor-pointer"
                  >
                    <Github size={13} />
                    {project.githubBackendUrl
                      ? "Frontend Repository"
                      : "Source Repository"}
                  </a>
                )}
                {project.githubBackendUrl && (
                  <a
                    href={project.githubBackendUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold text-[#041E42] dark:text-slate-200 hover:text-[#0084FF] bg-[#F7FAFE] hover:bg-[#EFF5FC] dark:bg-[#021329] dark:hover:bg-[#09244A] border border-[#DCE8F6] dark:border-[#123361] transition-all text-center cursor-pointer"
                  >
                    <Github size={13} />
                    Backend Repository
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;

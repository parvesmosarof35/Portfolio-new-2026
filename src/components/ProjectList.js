"use client";
import React, { useState, useEffect } from "react";
import ProjectCard from "@/components/ProjectCard";
import { Layers } from "lucide-react";
import { trackSearchQuery } from "@/lib/telemetry";

const ProjectList = ({ initialProjects = [] }) => {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const getFilteredProjects = () => {
    return initialProjects.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase()) ||
        project.techStack.some((tech) =>
          tech.toLowerCase().includes(search.toLowerCase())
        );

      if (!matchesSearch) return false;

      if (filter === "all") return true;
      if (filter === "personal") return project.type === "personal";
      if (filter === "client") return project.type === "client";
      return project.category.toLowerCase() === filter.toLowerCase();
    });
  };

  const filterTabs = [
    { name: "All Work", value: "all" },
    { name: "Fullstack", value: "fullstack" },
    { name: "Frontend", value: "frontend" },
    { name: "Backend", value: "backend" },
    { name: "Personal", value: "personal" },
    { name: "Client", value: "client" },
  ];

  const filteredProjects = getFilteredProjects();

  useEffect(() => {
    const clean = search.trim();
    if (clean.length < 2) return;
    const timer = setTimeout(() => {
      trackSearchQuery(clean, filteredProjects.length);
    }, 700);
    return () => clearTimeout(timer);
  }, [search, filteredProjects.length]);

  return (
    <div className="space-y-10">
      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#E2ECF7] dark:border-[#123361] pb-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 justify-center">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                filter === tab.value
                  ? "bg-[#0084FF] text-white shadow-md shadow-[#0084FF]/25"
                  : "bg-white dark:bg-[#051B38] text-[#3B4F6B] dark:text-slate-300 border border-[#DCE8F6] dark:border-[#123361] hover:border-[#0084FF]/40 hover:bg-[#F1F6FC] dark:hover:bg-[#09244A]"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search tech, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 text-xs rounded-full bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 transition-colors shadow-sm"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id || project._id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
          <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400">
            <Layers size={36} />
          </div>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
            No Projects Found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-455 max-w-sm">
            We couldn't find any projects matching the selected filters or search
            input. Try resetting filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProjectList;

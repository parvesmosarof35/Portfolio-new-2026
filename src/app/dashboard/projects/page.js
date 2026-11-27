"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUploadFileMutation,
} from "@/store/apiSlice";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Monitor,
  Briefcase,
  Video,
  FolderKanban,
  ExternalLink,
  Search,
  Eye,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import TagInput from "@/components/dashboard/TagInput";
import ConfirmModal from "@/components/dashboard/ConfirmModal";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ManageProjects = () => {
  const { data: projectsData, isLoading } = useGetProjectsQuery();
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const isSaving = isCreating || isUpdating;
  const projects = Array.isArray(projectsData) ? projectsData : [];

  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [manualImageUrl, setManualImageUrl] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "personal",
    category: "Fullstack",
    techStack: [],
    liveUrl: "",
    githubUrl: "",
    githubBackendUrl: "",
    imageUrl: "",
    images: [],
    videoUrl: "",
    status: "Completed",
    date: "",
  });

  const filteredProjects = projects.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(p.title || "").toLowerCase().includes(q) ||
      String(p.description || "").toLowerCase().includes(q) ||
      (p.techStack || []).some((t) => t.toLowerCase().includes(q));
    if (!matchesSearch) return false;
    if (filter === "all") return true;
    if (filter === "personal" || filter === "client") return p.type === filter;
    return String(p.category || "").toLowerCase() === filter;
  });

  const openAddModal = () => {
    setCurrentProject(null);
    setManualImageUrl("");
    setFormData({
      title: "",
      description: "",
      type: "personal",
      category: "Fullstack",
      techStack: [],
      liveUrl: "",
      githubUrl: "",
      githubBackendUrl: "",
      imageUrl: "",
      images: [],
      videoUrl: "",
      status: "Completed",
      date: new Date().toISOString().substring(0, 7),
    });
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setCurrentProject(project);
    setManualImageUrl("");
    const existingImages =
      Array.isArray(project.images) && project.images.length > 0
        ? project.images
        : project.imageUrl
          ? [project.imageUrl]
          : [];

    setFormData({
      title: project.title || "",
      description: project.description || "",
      type: project.type || "personal",
      category: project.category || "Fullstack",
      techStack: Array.isArray(project.techStack) ? project.techStack : [],
      liveUrl: project.liveUrl || "",
      githubUrl: project.githubUrl || "",
      githubBackendUrl: project.githubBackendUrl || "",
      imageUrl: project.imageUrl || "",
      images: existingImages,
      videoUrl: project.videoUrl || "",
      status: project.status || "Completed",
      date: project.date || "",
    });
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteProject(deleteTargetId).unwrap();
      toast.success("Project deleted!");
      setDeleteTargetId(null);
    } catch {
      toast.error("Failed to delete project.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddManualImage = () => {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, clean],
    }));
    setManualImageUrl("");
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newUrls = [];
    for (const file of files) {
      if (
        !file.type.startsWith("image/") &&
        !file.name.toLowerCase().match(/\.(heic|heif|jpg|jpeg|png|gif|webp)$/)
      ) {
        toast.error(`${file.name} is not an image.`);
        continue;
      }
      if (file.size > 20 * 1024 * 1024) {
        toast.error(`${file.name} is over 20MB.`);
        continue;
      }

      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await uploadFile(fd).unwrap();
        newUrls.push(res.url);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    if (newUrls.length > 0) {
      toast.success(`${newUrls.length} image(s) uploaded!`);
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...newUrls],
      }));
    }
    e.target.value = "";
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      toast.error("Video must be under 100MB.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    const toastId = toast.loading("Uploading video...");
    try {
      const res = await uploadFile(fd).unwrap();
      setFormData((prev) => ({ ...prev, videoUrl: res.url }));
      toast.success("Video uploaded!", { id: toastId });
    } catch {
      toast.error("Video upload failed", { id: toastId });
    }
    e.target.value = "";
  };

  const moveImage = (fromIdx, toIdx) => {
    setFormData((prev) => {
      const list = [...prev.images];
      const [item] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, item);
      return { ...prev, images: list };
    });
  };

  const removeImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (formData.techStack.length === 0) {
      toast.error("Please add at least one technology tag.");
      return;
    }

    const mainImageUrl =
      formData.images[0] ||
      formData.imageUrl ||
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60";

    const projectData = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      category: formData.category,
      techStack: formData.techStack,
      liveUrl: formData.liveUrl,
      githubUrl: formData.githubUrl,
      githubBackendUrl: formData.githubBackendUrl,
      imageUrl: mainImageUrl,
      images: formData.images.length > 0 ? formData.images : [mainImageUrl],
      videoUrl: formData.videoUrl,
      status: formData.status,
      date: formData.date,
    };

    try {
      if (currentProject) {
        await updateProject({
          id: currentProject.id || currentProject._id,
          ...projectData,
        }).unwrap();
        toast.success("Project updated!");
      } else {
        await createProject(projectData).unwrap();
        toast.success("Project created!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(
        "Failed to save project: " + (err?.data?.message || "Server error")
      );
    }
  };

  const filterTabs = [
    { label: "All", value: "all" },
    { label: "Fullstack", value: "fullstack" },
    { label: "Frontend", value: "frontend" },
    { label: "Backend", value: "backend" },
    { label: "Client", value: "client" },
    { label: "Personal", value: "personal" },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Projects ({projects.length})
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Visual card manager for your portfolio showcase and case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer transition-all shrink-0"
        >
          <Plus size={16} />
          Add New Project
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#051B38] p-3.5 rounded-2xl border border-[#E2ECF7] dark:border-[#123361] shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFilter(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                filter === t.value
                  ? "bg-[#0084FF] text-white"
                  : "bg-[#F7FAFE] dark:bg-[#021329] text-[#526680] dark:text-slate-300 hover:text-[#041E42]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A8C4]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects or tech..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:border-[#0084FF] text-[#041E42] dark:text-slate-200"
          />
        </div>
      </div>

      {/* Projects Visual Cards Grid */}
      {isLoading ? (
        <div className="p-16 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-[#E2ECF7] dark:border-[#123361]">
          <div className="w-7 h-7 border-3 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#526680]">Loading projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-14 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-dashed border-[#DCE8F6] dark:border-[#123361] space-y-2">
          <FolderKanban size={28} className="mx-auto text-[#94A8C4]" />
          <p className="text-sm font-bold text-[#041E42] dark:text-white">
            No matching projects
          </p>
          <p className="text-xs text-[#526680]">
            Try clearing filters or click &quot;Add New Project&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const projId = project.id || project._id;
            return (
              <div
                key={projId}
                className="flex flex-col rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] overflow-hidden shadow-sm hover:shadow-lg hover:border-[#0084FF]/40 transition-all"
              >
                <div className="relative h-40 bg-[#F1F6FC] dark:bg-[#021329]">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FolderKanban size={28} className="text-[#94A8C4]" />
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-white ${
                        project.type === "client"
                          ? "bg-[#041E42]/90"
                          : "bg-[#0084FF]/95"
                      }`}
                    >
                      {project.type === "client" ? (
                        <Briefcase size={10} />
                      ) : (
                        <Monitor size={10} />
                      )}
                      {project.type}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#041E42]">
                      {project.category}
                    </span>
                  </div>

                  <span
                    className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${
                      project.status === "Completed"
                        ? "bg-emerald-500"
                        : project.status === "In Progress"
                          ? "bg-[#0084FF]"
                          : "bg-slate-500"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-1 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#041E42] dark:text-white line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#526680] dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 flex-1 items-start content-start">
                    {(project.techStack || []).slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded bg-[#F1F6FC] dark:bg-[#09244A] text-[10px] font-semibold text-[#1E3A5F] dark:text-slate-200 border border-[#DCE8F6] dark:border-[#163B6E]"
                      >
                        {tech}
                      </span>
                    ))}
                    {(project.techStack || []).length > 5 && (
                      <span className="text-[10px] font-bold text-[#526680] px-1">
                        +{project.techStack.length - 5}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#EDF3FA] dark:border-[#123361]">
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF] hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <Link
                      href={`/project/${projId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl border border-[#DCE8F6] dark:border-[#123361] text-[#3B4F6B] dark:text-slate-300 hover:border-[#0084FF] hover:text-[#0084FF] transition-colors"
                      title="Preview Public Page"
                    >
                      <Eye size={14} />
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl border border-[#DCE8F6] dark:border-[#123361] text-[#3B4F6B] dark:text-slate-300 hover:border-[#0084FF] hover:text-[#0084FF] transition-colors"
                        title="Open Live Site"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(projId)}
                      className="p-2 rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      title="Delete Project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit/Add Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[#041E42]/50 dark:bg-[#021329]/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-2xl p-6 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto z-10 animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#123361] pb-3">
              <h2 className="text-base font-black text-[#041E42] dark:text-white">
                {currentProject ? "Edit Project" : "Add New Project"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#526680] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Project Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. Cloud Deployment Platform"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Project Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  className={`${fieldClass} resize-y`}
                  placeholder="Describe architecture, features, and business impact..."
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="personal">Personal</option>
                    <option value="client">Client</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="Fullstack">Fullstack</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="UI/UX">UI/UX</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Planned">Planned</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Date
                  </label>
                  <input
                    type="month"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
              </div>

              <TagInput
                label="Tech Stack"
                value={formData.techStack}
                onChange={(next) =>
                  setFormData((prev) => ({ ...prev, techStack: next }))
                }
                placeholder="Type technology & press Enter..."
                suggestions={[
                  "Next.js",
                  "React",
                  "TypeScript",
                  "Node.js",
                  "Express.js",
                  "MongoDB",
                  "PostgreSQL",
                  "Docker",
                  "Tailwind CSS",
                ]}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Live URL
                  </label>
                  <input
                    type="url"
                    name="liveUrl"
                    value={formData.liveUrl}
                    onChange={handleInputChange}
                    className={fieldClass}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Main / Frontend Repo
                  </label>
                  <input
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleInputChange}
                    className={fieldClass}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Backend Repo
                  </label>
                  <input
                    type="url"
                    name="githubBackendUrl"
                    value={formData.githubBackendUrl}
                    onChange={handleInputChange}
                    className={fieldClass}
                    placeholder="https://github.com/..."
                  />
                </div>
              </div>

              {/* Gallery Manager with Touch-Friendly Controls */}
              <div className="space-y-2 pt-2 border-t border-[#EDF3FA] dark:border-[#123361]">
                <div className="flex justify-between items-center">
                  <div>
                    <label className="font-bold text-[#526680] dark:text-slate-300">
                      Showcase Gallery (#1 = Cover Image)
                    </label>
                  </div>
                  <label className="cursor-pointer text-xs font-bold text-[#006EE6] dark:text-[#38A3FF] bg-[#0084FF]/10 hover:bg-[#0084FF]/20 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1">
                    {isUploading ? (
                      <span className="animate-pulse">Uploading...</span>
                    ) : (
                      <>
                        <Plus size={12} /> Upload Images
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                        />
                      </>
                    )}
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste image URL and click Add..."
                    className="flex-1 px-3 py-1.5 text-[11px] rounded-lg bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:border-[#0084FF]"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualImage}
                    className="px-3 py-1.5 rounded-lg bg-[#041E42] text-white text-[11px] font-bold hover:bg-[#072C5E] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {formData.images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    {formData.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="rounded-xl overflow-hidden border border-[#DCE8F6] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329] flex flex-col"
                      >
                        <div className="relative h-24">
                          <img
                            src={url}
                            alt={`Gallery ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-1.5 left-1.5 text-[10px] font-black px-2 py-0.5 rounded-md shadow ${
                              idx === 0
                                ? "bg-amber-500 text-white"
                                : "bg-[#041E42]/85 text-white"
                            }`}
                          >
                            {idx === 0 ? "★ Cover" : `#${idx + 1}`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 p-1.5 bg-white dark:bg-[#051B38] border-t border-[#EDF3FA] dark:border-[#123361]">
                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => moveImage(idx, 0)}
                                title="Set as Cover"
                                className="p-1 rounded bg-amber-500/15 text-amber-600 hover:bg-amber-500 hover:text-white cursor-pointer"
                              >
                                <Star size={11} />
                              </button>
                            )}
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => moveImage(idx, idx - 1)}
                                title="Move Left"
                                className="p-1 rounded bg-[#F1F6FC] dark:bg-[#09244A] text-[#041E42] dark:text-slate-200 cursor-pointer"
                              >
                                <ChevronLeft size={11} />
                              </button>
                            )}
                            {idx < formData.images.length - 1 && (
                              <button
                                type="button"
                                onClick={() => moveImage(idx, idx + 1)}
                                title="Move Right"
                                className="p-1 rounded bg-[#F1F6FC] dark:bg-[#09244A] text-[#041E42] dark:text-slate-200 cursor-pointer"
                              >
                                <ChevronRight size={11} />
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            title="Remove Image"
                            className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-5 border-2 border-dashed border-[#DCE8F6] dark:border-[#123361] rounded-xl text-center text-[#526680]">
                    No images added yet (a clean fallback cover will be used).
                  </div>
                )}
              </div>

              {/* Optional Video */}
              <div className="space-y-2 pt-2 border-t border-[#EDF3FA] dark:border-[#123361]">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-[#526680] dark:text-slate-300 flex items-center gap-1.5">
                    <Video size={14} className="text-[#0084FF]" />
                    Video Demo (Optional)
                  </label>
                  <label className="cursor-pointer text-xs font-bold text-[#006EE6] dark:text-[#38A3FF] bg-[#0084FF]/10 hover:bg-[#0084FF]/20 px-3 py-1 rounded-full flex items-center gap-1">
                    <Plus size={12} /> Upload Video
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleVideoUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                <input
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleInputChange}
                  className={fieldClass}
                  placeholder="https://..."
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#EDF3FA] dark:border-[#123361]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#DCE8F6] dark:border-[#123361] text-[#3B4F6B] dark:text-slate-300 hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || isSaving}
                  className="px-6 py-2.5 rounded-xl text-white bg-[#0084FF] hover:bg-[#006EE6] shadow shadow-[#0084FF]/25 cursor-pointer font-bold disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : currentProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Project?"
        description="This project will be permanently deleted from your portfolio."
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default ManageProjects;

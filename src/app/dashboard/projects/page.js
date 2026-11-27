"use client";
import React, { useState } from "react";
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
} from "lucide-react";
import toast from "react-hot-toast";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ManageProjects = () => {
  const { data: projectsData, isLoading } = useGetProjectsQuery();
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const [deleteProject] = useDeleteProjectMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const isSaving = isCreating || isUpdating;
  const projects = Array.isArray(projectsData) ? projectsData : [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [manualImageUrl, setManualImageUrl] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "personal",
    category: "Frontend",
    techStackString: "",
    liveUrl: "",
    githubUrl: "",
    githubBackendUrl: "",
    imageUrl: "",
    imagesString: "",
    videoUrl: "",
    status: "Completed",
    date: "",
  });

  const openAddModal = () => {
    setCurrentProject(null);
    setManualImageUrl("");
    setFormData({
      title: "",
      description: "",
      type: "personal",
      category: "Fullstack",
      techStackString: "",
      liveUrl: "",
      githubUrl: "",
      githubBackendUrl: "",
      imageUrl: "",
      imagesString: "",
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
        ? project.images.join(", ")
        : project.imageUrl || "";

    setFormData({
      title: project.title || "",
      description: project.description || "",
      type: project.type || "personal",
      category: project.category || "Fullstack",
      techStackString: Array.isArray(project.techStack)
        ? project.techStack.join(", ")
        : "",
      liveUrl: project.liveUrl || "",
      githubUrl: project.githubUrl || "",
      githubBackendUrl: project.githubBackendUrl || "",
      imageUrl: project.imageUrl || "",
      imagesString: existingImages,
      videoUrl: project.videoUrl || "",
      status: project.status || "Completed",
      date: project.date || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this project?")) {
      try {
        await deleteProject(id).unwrap();
        toast.success("Project deleted successfully!");
      } catch {
        toast.error("Failed to delete project.");
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddManualImage = () => {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    setFormData((prev) => {
      const currentImages = prev.imagesString
        ? prev.imagesString.split(",").map((u) => u.trim()).filter(Boolean)
        : [];
      return { ...prev, imagesString: [...currentImages, clean].join(", ") };
    });
    setManualImageUrl("");
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newUrls = [];
    for (const file of files) {
      const isImage =
        file.type.startsWith("image/") ||
        file.name.toLowerCase().match(/\.(heic|heif|jpg|jpeg|png|gif|webp)$/);
      if (!isImage) {
        toast.error(`File ${file.name} is not an image.`);
        continue;
      }

      if (file.size > 20 * 1024 * 1024) {
        toast.error(`File ${file.name} is too large. Max size is 20MB.`);
        continue;
      }

      const formDataUpload = new FormData();
      formDataUpload.append("file", file);

      try {
        const response = await uploadFile(formDataUpload).unwrap();
        newUrls.push(response.url);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    if (newUrls.length > 0) {
      toast.success(`${newUrls.length} image(s) uploaded successfully!`);
      setFormData((prev) => {
        const currentImages = prev.imagesString
          ? prev.imagesString.split(",").map((u) => u.trim()).filter(Boolean)
          : [];
        const combined = [...currentImages, ...newUrls].join(", ");
        return { ...prev, imagesString: combined };
      });
    }

    e.target.value = "";
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo =
      file.type.startsWith("video/") ||
      file.name.toLowerCase().match(/\.(mp4|webm|ogg|mov|mkv|avi)$/);
    if (!isVideo) {
      toast.error(`File ${file.name} is not a valid video.`);
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error(`Video file ${file.name} is too large. Max size is 100MB.`);
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    const toastId = toast.loading("Uploading video file...");
    try {
      const response = await uploadFile(formDataUpload).unwrap();
      setFormData((prev) => ({ ...prev, videoUrl: response.url }));
      toast.success("Video uploaded successfully!", { id: toastId });
    } catch {
      toast.error("Failed to upload video", { id: toastId });
    }

    e.target.value = "";
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const techStack = formData.techStackString
      .split(",")
      .map((tech) => tech.trim())
      .filter((tech) => tech.length > 0);

    const images = formData.imagesString
      .split(",")
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    const mainImageUrl =
      images[0] ||
      formData.imageUrl ||
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60";

    const projectData = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      category: formData.category,
      techStack,
      liveUrl: formData.liveUrl,
      githubUrl: formData.githubUrl,
      githubBackendUrl: formData.githubBackendUrl,
      imageUrl: mainImageUrl,
      images: images.length > 0 ? images : [mainImageUrl],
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
        toast.success("Project updated successfully!");
      } else {
        await createProject(projectData).unwrap();
        toast.success("Project created successfully!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(
        "Failed to save project: " + (err?.data?.message || "Server error")
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Project Manager
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Configure project cards dynamically featured on your homepage and
            portfolio.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/20 cursor-pointer transition-all shrink-0"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {/* Projects List Table */}
      <div className="bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-[#3B4F6B] dark:text-slate-300">
            <thead className="text-[10px] uppercase font-bold text-[#526680] dark:text-slate-400 bg-[#F7FAFE] dark:bg-[#021329] border-b border-[#E2ECF7] dark:border-[#123361]">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Type / Category</th>
                <th className="px-6 py-4">Tech Stack</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3FA] dark:divide-[#123361]">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="w-6 h-6 border-2 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-xs text-[#526680]">
                      Loading projects...
                    </span>
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-[#526680]">
                    No projects yet. Click &quot;New Project&quot; to create one.
                  </td>
                </tr>
              ) : (
                projects.map((project) => {
                  const projId = project.id || project._id;
                  return (
                    <tr
                      key={projId}
                      className="hover:bg-[#F7FAFE] dark:hover:bg-[#09244A]/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-[#DCE8F6] dark:border-[#163B6E] bg-[#F1F6FC] dark:bg-[#021329] flex items-center justify-center">
                            {project.imageUrl ? (
                              <img
                                src={project.imageUrl}
                                alt={project.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <FolderKanban size={16} className="text-[#94A8C4]" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-[#041E42] dark:text-slate-100 block">
                              {project.title}
                            </span>
                            <span className="text-[10px] text-[#526680] dark:text-slate-400">
                              {project.date}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              project.type === "client"
                                ? "bg-[#041E42]/10 text-[#041E42] dark:bg-[#0084FF]/15 dark:text-[#38A3FF]"
                                : "bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]"
                            }`}
                          >
                            {project.type === "client" ? (
                              <Briefcase size={10} />
                            ) : (
                              <Monitor size={10} />
                            )}
                            {project.type}
                          </span>
                          <span className="text-[10px] font-semibold text-[#526680] dark:text-slate-400">
                            {project.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(project.techStack || []).map((tech) => (
                            <span
                              key={tech}
                              className="px-1.5 py-0.5 rounded bg-[#F1F6FC] dark:bg-[#09244A] text-[10px] text-[#1E3A5F] dark:text-slate-300 border border-[#DCE8F6] dark:border-[#163B6E]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            project.status === "Completed"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : project.status === "In Progress"
                                ? "bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]"
                                : "bg-slate-500/10 text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(project)}
                            className="p-1.5 rounded-lg text-[#526680] hover:text-[#0084FF] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
                            title="Edit Project"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(projId)}
                            className="p-1.5 rounded-lg text-[#526680] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Add Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[#041E42]/45 dark:bg-[#021329]/75 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-xl p-6 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto z-10 animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#123361] pb-3">
              <h2 className="text-base font-black text-[#041E42] dark:text-white">
                {currentProject
                  ? "Edit Project Details"
                  : "Add New Portfolio Project"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#526680] hover:text-[#041E42] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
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
                  placeholder="e.g. SpeedRing Core Engine"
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
                  rows="3"
                  className={`${fieldClass} resize-y`}
                  placeholder="Brief description summarizing key results..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Project Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="personal">Personal Project</option>
                    <option value="client">Client Project</option>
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
                    <option value="Frontend">Frontend Dev</option>
                    <option value="Backend">Backend Dev</option>
                    <option value="Fullstack">Full-Stack Dev</option>
                    <option value="UI/UX">UI/UX Layout</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Tech Stack (comma-separated)
                </label>
                <input
                  type="text"
                  name="techStackString"
                  value={formData.techStackString}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. React, Node.js, Express, Postgres, Docker"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                    placeholder="https://example.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Frontend / Main Repo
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
                    Backend Repo (Optional)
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

              {/* Showcase Image Gallery */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <label className="font-bold text-[#526680] dark:text-slate-300">
                      Showcase Image Gallery
                    </label>
                    <p className="text-[10px] text-[#526680] dark:text-slate-400">
                      Image #1 will automatically be used as the Main Cover
                      Image.
                    </p>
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

                {/* Optional Manual URL Add */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste an image URL and click Add..."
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

                <div className="flex flex-wrap gap-3 pt-2">
                  {formData.imagesString ? (
                    (() => {
                      const imgList = formData.imagesString
                        .split(",")
                        .map((u) => u.trim())
                        .filter(Boolean);
                      if (imgList.length === 0) return null;
                      return imgList.map((url, idx) => (
                        <div
                          key={idx}
                          className="relative group rounded-xl overflow-hidden border-2 border-[#DCE8F6] dark:border-[#123361] w-28 h-28 bg-[#F1F6FC] dark:bg-[#021329] shadow-sm"
                        >
                          <img
                            src={url}
                            alt={`Upload ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-1.5 left-1.5 text-[10px] font-black px-2 py-0.5 rounded-md shadow-md z-10 ${
                              idx === 0
                                ? "bg-amber-500 text-white"
                                : "bg-[#041E42]/85 text-white border border-white/15"
                            }`}
                          >
                            {idx === 0 ? "★ Cover (#1)" : `#${idx + 1}`}
                          </span>

                          <div className="absolute inset-0 bg-[#041E42]/80 flex flex-col items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity p-1 z-20">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const list = [...imgList];
                                  const [target] = list.splice(idx, 1);
                                  list.unshift(target);
                                  setFormData((prev) => ({
                                    ...prev,
                                    imagesString: list.join(", "),
                                  }));
                                }}
                                className="text-[9px] font-extrabold px-2 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors w-full text-center cursor-pointer"
                              >
                                Make Cover (#1)
                              </button>
                            )}

                            <div className="flex items-center gap-1">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const list = [...imgList];
                                    [list[idx], list[idx - 1]] = [
                                      list[idx - 1],
                                      list[idx],
                                    ];
                                    setFormData((prev) => ({
                                      ...prev,
                                      imagesString: list.join(", "),
                                    }));
                                  }}
                                  className="px-2 py-1 text-[10px] font-bold bg-[#0084FF] hover:bg-[#006EE6] text-white rounded cursor-pointer"
                                  title="Move Left"
                                >
                                  ←
                                </button>
                              )}

                              {idx < imgList.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const list = [...imgList];
                                    [list[idx], list[idx + 1]] = [
                                      list[idx + 1],
                                      list[idx],
                                    ];
                                    setFormData((prev) => ({
                                      ...prev,
                                      imagesString: list.join(", "),
                                    }));
                                  }}
                                  className="px-2 py-1 text-[10px] font-bold bg-[#0084FF] hover:bg-[#006EE6] text-white rounded cursor-pointer"
                                  title="Move Right"
                                >
                                  →
                                </button>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const list = imgList.filter((_, i) => i !== idx);
                                setFormData((prev) => ({
                                  ...prev,
                                  imagesString: list.join(", "),
                                }));
                              }}
                              className="flex items-center gap-1 text-[9px] font-bold text-red-300 hover:text-red-200 transition-colors cursor-pointer"
                            >
                              <Trash2 size={12} /> Remove
                            </button>
                          </div>
                        </div>
                      ));
                    })()
                  ) : (
                    <div className="w-full py-6 border-2 border-dashed border-[#DCE8F6] dark:border-[#123361] rounded-xl flex flex-col items-center justify-center text-[#526680]">
                      <p className="text-xs font-semibold">No images added yet</p>
                      <p className="text-[10px] mt-0.5">
                        Click &quot;Upload Images&quot; or paste an image URL
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Project Video */}
              <div className="space-y-2 pt-2 border-t border-[#EDF3FA] dark:border-[#123361]">
                <div className="flex justify-between items-center">
                  <div>
                    <label className="font-bold text-[#526680] dark:text-slate-300 flex items-center gap-1.5">
                      <Video size={14} className="text-[#0084FF]" />
                      Project Video Demo (Optional)
                    </label>
                    <p className="text-[10px] text-[#526680] dark:text-slate-400">
                      Upload an MP4/WebM video or paste a video URL.
                    </p>
                  </div>
                  <label className="cursor-pointer text-xs font-bold text-[#006EE6] dark:text-[#38A3FF] bg-[#0084FF]/10 hover:bg-[#0084FF]/20 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1">
                    {isUploading ? (
                      <span className="animate-pulse">Uploading...</span>
                    ) : (
                      <>
                        <Plus size={12} /> Upload Video
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={handleVideoUpload}
                          disabled={isUploading}
                        />
                      </>
                    )}
                  </label>
                </div>

                <input
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleInputChange}
                  className={fieldClass}
                  placeholder="https://example.com/demo.mp4 or uploaded video URL"
                />

                {formData.videoUrl && (
                  <div className="relative mt-2 rounded-xl overflow-hidden border border-[#DCE8F6] dark:border-[#123361] bg-black max-h-48 group">
                    <video
                      src={formData.videoUrl}
                      controls
                      className="w-full max-h-48 object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, videoUrl: "" }))
                      }
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600/90 text-white hover:bg-red-700 transition-colors shadow-md z-10 cursor-pointer"
                      title="Remove Video"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Project Status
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
                    Date (YYYY-MM)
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
                  className="px-5 py-2.5 rounded-xl text-white bg-[#0084FF] hover:bg-[#006EE6] shadow shadow-[#0084FF]/20 cursor-pointer font-bold disabled:opacity-50"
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
    </div>
  );
};

export default ManageProjects;

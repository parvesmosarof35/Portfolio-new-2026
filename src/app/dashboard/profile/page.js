"use client";
import React, { useState } from "react";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadFileMutation,
} from "@/store/apiSlice";
import {
  Save,
  User,
  Code,
  Phone,
  FileText,
  ExternalLink,
  Trash2,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import TagInput from "@/components/dashboard/TagInput";

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors";

const EMPTY_PROFILE = {
  name: "",
  title: "",
  shortBio: "",
  aboutMe: "",
  workPhilosophy: "",
  skillsFrontend: "",
  skillsBackend: "",
  skillsDevops: "",
  email: "",
  phone: "",
  whatsapp: "",
  linkedin: "",
  facebook: "",
  github: "",
  location: "",
  resumeUrl: "",
  avatarUrl: "",
  stats: {
    experienceYears: "0",
    projectsCompleted: "0",
    happyClients: "0",
    successRate: "0%",
  },
};

function ProfileEditorForm({ initialProfile }) {
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [activeTab, setActiveTab] = useState("basic");
  const [draft, setDraft] = useState({
    ...EMPTY_PROFILE,
    ...initialProfile,
    stats: {
      ...EMPTY_PROFILE.stats,
      ...(initialProfile?.stats || {}),
    },
  });
  const [isDirty, setIsDirty] = useState(false);

  const updateField = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateField({ [name]: value });
  };

  const handleStatsChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({
      ...prev,
      stats: { ...prev.stats, [name]: value },
    }));
    setIsDirty(true);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file only.");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    if (draft.avatarUrl) formData.append("oldFileUrl", draft.avatarUrl);

    const toastId = toast.loading("Uploading avatar...");
    try {
      const response = await uploadFile(formData).unwrap();
      const next = { ...draft, avatarUrl: response.url };
      setDraft(next);
      await updateProfile(next).unwrap();
      setIsDirty(false);
      toast.success("Avatar uploaded and saved!", { id: toastId });
    } catch (err) {
      toast.error("Upload failed: " + (err?.data?.message || "Server error"), {
        id: toastId,
      });
    }
    e.target.value = "";
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file only.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("PDF must be under 5 MB.");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    if (draft.resumeUrl) formData.append("oldFileUrl", draft.resumeUrl);

    const toastId = toast.loading("Uploading resume PDF...");
    try {
      const response = await uploadFile(formData).unwrap();
      const next = { ...draft, resumeUrl: response.url };
      setDraft(next);
      await updateProfile(next).unwrap();
      setIsDirty(false);
      toast.success("Resume uploaded and saved!", { id: toastId });
    } catch (err) {
      toast.error("Upload failed: " + (err?.data?.message || "Server error"), {
        id: toastId,
      });
    }
    e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(draft).unwrap();
      setIsDirty(false);
      toast.success("Profile saved and live on public site!");
    } catch (err) {
      toast.error(
        "Failed to save profile: " + (err?.data?.message || "Server error")
      );
    }
  };

  const tabs = [
    { id: "basic", label: "Basic & Bio", icon: <User size={14} /> },
    { id: "skills", label: "Skills & Story", icon: <Code size={14} /> },
    { id: "contact", label: "Contact & Social", icon: <Phone size={14} /> },
    { id: "resume", label: "Resume & Stats", icon: <FileText size={14} /> },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in text-left">
      {/* Sticky Top Header with Save Button */}
      <div className="sticky top-14 md:top-0 z-30 bg-[#F7FAFE]/95 dark:bg-[#021329]/95 backdrop-blur-md py-3 border-b border-[#E2ECF7] dark:border-[#123361] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#041E42] dark:text-white flex items-center gap-2">
            Profile Editor
            {isDirty && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                Unsaved changes
              </span>
            )}
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400">
            Edit your info section by section and click Save anytime.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer transition-all disabled:opacity-50 shrink-0"
        >
          <Save size={15} />
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#041E42] dark:bg-[#0084FF] text-white shadow-sm"
                : "bg-white dark:bg-[#051B38] text-[#3B4F6B] dark:text-slate-300 border border-[#DCE8F6] dark:border-[#123361] hover:border-[#0084FF]"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Basic & Bio */}
      {activeTab === "basic" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center pb-5 border-b border-[#EDF3FA] dark:border-[#123361]">
            <div className="flex items-center gap-4 md:col-span-2">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F1F6FC] dark:bg-[#021329] border-2 border-[#DCE8F6] dark:border-[#163B6E] shrink-0 flex items-center justify-center">
                {draft.avatarUrl ? (
                  <img
                    src={draft.avatarUrl}
                    alt="Avatar Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={28} className="text-[#94A8C4]" />
                )}
              </div>
              <div className="space-y-2 flex-1">
                <label className="font-bold text-[#041E42] dark:text-slate-200 block">
                  Profile Photo
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF]/20 cursor-pointer">
                    <Upload size={13} />
                    {isUploading ? "Uploading..." : "Upload New Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                  {draft.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => updateField({ avatarUrl: "" })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 size={12} /> Clear
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  name="avatarUrl"
                  value={draft.avatarUrl}
                  onChange={handleInputChange}
                  placeholder="Or paste image URL..."
                  className="w-full px-3 py-1.5 text-[11px] rounded-lg bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:border-[#0084FF]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={draft.location}
                onChange={handleInputChange}
                required
                className={inputClass}
                placeholder="e.g. Dhaka, Bangladesh"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={draft.name}
              onChange={handleInputChange}
              required
              className={inputClass}
            />
          </div>

          <TagInput
            label="Hero Rotating Titles (Typewriter)"
            value={draft.title}
            onChange={(val) => updateField({ title: val })}
            placeholder="Add role title & press Enter..."
            suggestions={[
              "Full-Stack Developer",
              "Backend Developer",
              "Next.js Developer",
              "AWS & DevOps Engineer",
              "MERN Stack Developer",
            ]}
          />

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Short Bio (Hero Section)
            </label>
            <textarea
              name="shortBio"
              value={draft.shortBio}
              onChange={handleInputChange}
              required
              rows="3"
              className={`${inputClass} resize-y`}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Skills & Story */}
      {activeTab === "skills" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-5 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              About Me Story
            </label>
            <textarea
              name="aboutMe"
              value={draft.aboutMe}
              onChange={handleInputChange}
              required
              rows="6"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Work Style &amp; Philosophy
            </label>
            <textarea
              name="workPhilosophy"
              value={draft.workPhilosophy}
              onChange={handleInputChange}
              rows="3"
              className={`${inputClass} resize-y`}
            />
          </div>

          <TagInput
            label="Frontend Skills"
            value={draft.skillsFrontend}
            onChange={(val) => updateField({ skillsFrontend: val })}
            suggestions={["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit"]}
          />

          <TagInput
            label="Backend & Database Skills"
            value={draft.skillsBackend}
            onChange={(val) => updateField({ skillsBackend: val })}
            suggestions={["Node.js", "NestJS", "Express.js", "MongoDB", "PostgreSQL", "Redis"]}
          />

          <TagInput
            label="Tools & DevOps Skills"
            value={draft.skillsDevops}
            onChange={(val) => updateField({ skillsDevops: val })}
            suggestions={["Docker", "AWS EC2", "Nginx", "CI/CD", "Dokploy", "Linux", "Git"]}
          />
        </div>
      )}

      {/* Tab 3: Contact & Social */}
      {activeTab === "contact" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Public Email
              </label>
              <input
                type="email"
                name="email"
                value={draft.email}
                onChange={handleInputChange}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={draft.phone}
                onChange={handleInputChange}
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                WhatsApp URL
              </label>
              <input
                type="url"
                name="whatsapp"
                value={draft.whatsapp}
                onChange={handleInputChange}
                placeholder="https://wa.me/..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                GitHub URL
              </label>
              <input
                type="url"
                name="github"
                value={draft.github}
                onChange={handleInputChange}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                LinkedIn URL
              </label>
              <input
                type="url"
                name="linkedin"
                value={draft.linkedin}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/in/..."
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Facebook URL
              </label>
              <input
                type="url"
                name="facebook"
                value={draft.facebook}
                onChange={handleInputChange}
                placeholder="https://facebook.com/..."
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Resume & Stats */}
      {activeTab === "resume" && (
        <div className="space-y-6 text-xs">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
                <FileText size={16} className="text-[#0084FF]" /> Resume / CV
                (PDF)
              </h2>
              {draft.resumeUrl && (
                <div className="flex items-center gap-3">
                  <a
                    href={draft.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#006EE6] dark:text-[#38A3FF] hover:underline"
                  >
                    <ExternalLink size={12} /> View Current PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => updateField({ resumeUrl: "" })}
                    className="inline-flex items-center gap-1 font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-dashed border-[#DCE8F6] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329]/50 space-y-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF]/20 cursor-pointer">
                <Upload size={14} />
                {isUploading ? "Uploading PDF..." : "Upload Resume PDF (Max 5 MB)"}
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleResumeUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>

              <input
                type="url"
                name="resumeUrl"
                value={draft.resumeUrl}
                onChange={handleInputChange}
                placeholder="Or paste direct Resume PDF URL..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#041E42] dark:text-white">
              Homepage Counter Metrics
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Experience
                </label>
                <input
                  type="text"
                  name="experienceYears"
                  value={draft.stats.experienceYears}
                  onChange={handleStatsChange}
                  required
                  className={`${inputClass} text-center`}
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Projects Completed
                </label>
                <input
                  type="text"
                  name="projectsCompleted"
                  value={draft.stats.projectsCompleted}
                  onChange={handleStatsChange}
                  required
                  className={`${inputClass} text-center`}
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Happy Clients
                </label>
                <input
                  type="text"
                  name="happyClients"
                  value={draft.stats.happyClients}
                  onChange={handleStatsChange}
                  required
                  className={`${inputClass} text-center`}
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Success Rate
                </label>
                <input
                  type="text"
                  name="successRate"
                  value={draft.stats.successRate}
                  onChange={handleStatsChange}
                  required
                  className={`${inputClass} text-center`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

const ManageProfile = () => {
  const { data: profileData, isLoading } = useGetProfileQuery();

  if (isLoading || !profileData) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-center">
        <div className="w-8 h-8 border-4 border-[#0084FF] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs text-[#526680] dark:text-slate-400">
          Loading profile configuration...
        </p>
      </div>
    );
  }

  return (
    <ProfileEditorForm
      key={profileData._id || profileData.updatedAt || "loaded"}
      initialProfile={profileData}
    />
  );
};

export default ManageProfile;

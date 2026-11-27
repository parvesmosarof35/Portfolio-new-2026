"use client";
import React, { useState, useEffect } from "react";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadFileMutation,
} from "@/store/apiSlice";
import {
  Save,
  User,
  CheckCircle2,
  ShieldAlert,
  Code,
  ExternalLink,
  Trash2,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors";

const ManageProfile = () => {
  const { data: profileData, isLoading: isLoadingProfile } =
    useGetProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const [profile, setProfile] = useState({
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
      experienceYears: "",
      projectsCompleted: "",
      happyClients: "",
      successRate: "",
    },
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profileData) {
      setProfile({
        name: profileData.name || "",
        title: profileData.title || "",
        shortBio: profileData.shortBio || "",
        aboutMe: profileData.aboutMe || "",
        workPhilosophy: profileData.workPhilosophy || "",
        skillsFrontend: profileData.skillsFrontend || "",
        skillsBackend: profileData.skillsBackend || "",
        skillsDevops: profileData.skillsDevops || "",
        email: profileData.email || "",
        phone: profileData.phone || "",
        whatsapp: profileData.whatsapp || "",
        linkedin: profileData.linkedin || "",
        facebook: profileData.facebook || "",
        github: profileData.github || "",
        location: profileData.location || "",
        resumeUrl: profileData.resumeUrl || "",
        avatarUrl: profileData.avatarUrl || "",
        stats: {
          experienceYears: profileData.stats?.experienceYears || "0",
          projectsCompleted: profileData.stats?.projectsCompleted || "0",
          happyClients: profileData.stats?.happyClients || "0",
          successRate: profileData.stats?.successRate || "0%",
        },
      });
    }
  }, [profileData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file only.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Please upload a PDF under 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (profile.resumeUrl) {
      formData.append("oldFileUrl", profile.resumeUrl);
    }

    const toastId = toast.loading("Uploading resume PDF...");
    try {
      const response = await uploadFile(formData).unwrap();
      const updatedProfile = { ...profile, resumeUrl: response.url };
      setProfile(updatedProfile);
      await updateProfile(updatedProfile).unwrap();
      toast.success("Resume uploaded and saved!", { id: toastId });
    } catch (err) {
      toast.error("Upload failed: " + (err?.data?.message || "Server error"), {
        id: toastId,
      });
    }
    e.target.value = "";
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file only.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error("File is too large. Please upload an image under 20 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (profile.avatarUrl) {
      formData.append("oldFileUrl", profile.avatarUrl);
    }

    const toastId = toast.loading("Uploading avatar image...");
    try {
      const response = await uploadFile(formData).unwrap();
      const updatedProfile = { ...profile, avatarUrl: response.url };
      setProfile(updatedProfile);
      await updateProfile(updatedProfile).unwrap();
      toast.success("Avatar image uploaded and saved!", { id: toastId });
    } catch (err) {
      toast.error("Upload failed: " + (err?.data?.message || "Server error"), {
        id: toastId,
      });
    }
    e.target.value = "";
  };

  const handleStatsChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      stats: { ...prev.stats, [name]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profile).unwrap();
      toast.success("Profile updated successfully!");
      setSaved(true);
      setTimeout(() => setSaved(false), 5000);
    } catch (err) {
      toast.error(
        "Failed to save profile: " + (err?.data?.message || "Server error")
      );
    }
  };

  if (isLoadingProfile) {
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
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
          Profile Editor
        </h1>
        <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
          Customize your biography, coordinates, resume link, and technical
          credentials.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold animate-slide-up">
          <CheckCircle2 size={16} className="shrink-0" />
          Profile configuration updated successfully! Changes are live on the
          public pages.
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Basic Information Group */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-slate-200 flex items-center gap-1.5 pb-3 border-b border-[#EDF3FA] dark:border-[#123361]">
            <User size={16} className="text-[#0084FF]" /> Basic Bio Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleInputChange}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Professional Titles (Comma separated)
              </label>
              <input
                type="text"
                name="title"
                value={profile.title}
                onChange={handleInputChange}
                required
                placeholder="e.g. Full-Stack Developer, DevOps Expert"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Short Bio (Hero section introduction)
            </label>
            <input
              type="text"
              name="shortBio"
              value={profile.shortBio}
              onChange={handleInputChange}
              required
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Long Story (About Me Page Content)
            </label>
            <textarea
              name="aboutMe"
              value={profile.aboutMe}
              onChange={handleInputChange}
              required
              rows="5"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Avatar Image Uploader */}
            <div className="md:col-span-2 space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Avatar Profile Image
              </label>
              <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-[#DCE8F6] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329]/50">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#E2ECF7] dark:bg-[#09244A] border border-[#DCE8F6] dark:border-[#163B6E] shrink-0 shadow-sm flex items-center justify-center">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt="Avatar Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={24} className="text-[#94A8C4]" />
                  )}
                </div>
                <div className="flex-1 space-y-2 text-left">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={isUploading}
                    className="w-full text-xs text-[#526680] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#0084FF]/10 file:text-[#006EE6] dark:file:bg-[#0084FF]/20 dark:file:text-[#38A3FF] hover:file:bg-[#0084FF]/20 cursor-pointer"
                  />
                  <input
                    type="url"
                    name="avatarUrl"
                    value={profile.avatarUrl}
                    onChange={handleInputChange}
                    placeholder="Or paste avatar image URL..."
                    className="w-full px-3 py-1.5 text-[11px] rounded-lg bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:border-[#0084FF]"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1 self-stretch flex flex-col justify-end pb-1.5">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={profile.location}
                onChange={handleInputChange}
                required
                className={inputClass}
                placeholder="e.g. Dhaka, Bangladesh"
              />
            </div>
          </div>
        </div>

        {/* About Details & Technical Toolkit */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-slate-200 flex items-center gap-1.5 pb-3 border-b border-[#EDF3FA] dark:border-[#123361]">
            <Code size={16} className="text-[#0084FF]" /> About Page &amp;
            Technical Toolkit
          </h2>

          <div className="space-y-1">
            <label className="font-bold text-[#526680] dark:text-slate-300">
              Work Philosophy
            </label>
            <textarea
              name="workPhilosophy"
              value={profile.workPhilosophy}
              onChange={handleInputChange}
              rows="3"
              className={`${inputClass} resize-y`}
              placeholder="e.g. I believe in writing clear, maintainable code..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Frontend Skills (Comma separated)
              </label>
              <input
                type="text"
                name="skillsFrontend"
                value={profile.skillsFrontend}
                onChange={handleInputChange}
                className={inputClass}
                placeholder="React.js, Next.js, Tailwind CSS, TypeScript"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Backend Skills (Comma separated)
              </label>
              <input
                type="text"
                name="skillsBackend"
                value={profile.skillsBackend}
                onChange={handleInputChange}
                className={inputClass}
                placeholder="Node.js, Express.js, PostgreSQL, MongoDB"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Tools &amp; DevOps Skills (Comma separated)
              </label>
              <input
                type="text"
                name="skillsDevops"
                value={profile.skillsDevops}
                onChange={handleInputChange}
                className={inputClass}
                placeholder="Git, Docker, Linux, Vercel, Figma"
              />
            </div>
          </div>
        </div>

        {/* Contact and Links Group */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-slate-200 flex items-center gap-1.5 pb-3 border-b border-[#EDF3FA] dark:border-[#123361]">
            <ShieldAlert size={16} className="text-[#0084FF]" /> Contact
            Channels &amp; Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={profile.email}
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
                value={profile.phone}
                onChange={handleInputChange}
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                WhatsApp Link
              </label>
              <input
                type="url"
                name="whatsapp"
                value={profile.whatsapp}
                onChange={handleInputChange}
                placeholder="https://wa.me/..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                LinkedIn Profile Link
              </label>
              <input
                type="url"
                name="linkedin"
                value={profile.linkedin}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/in/..."
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Facebook Profile Link
              </label>
              <input
                type="url"
                name="facebook"
                value={profile.facebook}
                onChange={handleInputChange}
                placeholder="https://facebook.com/..."
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                GitHub Link
              </label>
              <input
                type="url"
                name="github"
                value={profile.github}
                onChange={handleInputChange}
                placeholder="https://github.com/..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EDF3FA] dark:border-[#123361]">
            <div className="flex items-center justify-between gap-2">
              <label className="font-bold text-[#526680] dark:text-slate-300 flex items-center gap-1.5">
                <FileText size={14} className="text-[#0084FF]" />
                Professional Resume (PDF)
              </label>
              {profile.resumeUrl && (
                <div className="flex items-center gap-2">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#006EE6] dark:text-[#38A3FF] hover:underline"
                  >
                    <ExternalLink size={12} /> View Current PDF
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile((prev) => ({ ...prev, resumeUrl: "" }))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <Trash2 size={12} /> Clear
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-dashed border-[#DCE8F6] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329]/50 space-y-3">
              <input
                type="file"
                accept=".pdf"
                onChange={handleResumeUpload}
                disabled={isUploading}
                className="w-full text-xs text-[#526680] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#0084FF]/10 file:text-[#006EE6] dark:file:bg-[#0084FF]/20 dark:file:text-[#38A3FF] hover:file:bg-[#0084FF]/20 cursor-pointer"
              />
              <input
                type="url"
                name="resumeUrl"
                value={profile.resumeUrl}
                onChange={handleInputChange}
                placeholder="Or paste direct Resume PDF URL..."
                className="w-full px-3 py-1.5 text-[11px] rounded-lg bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:border-[#0084FF]"
              />
            </div>
            <p className="text-[10px] text-[#526680] dark:text-slate-400">
              Only PDF format is supported (Max 5 MB). Uploaded files are stored
              on Cloudinary and saved directly to MongoDB.
            </p>
          </div>
        </div>

        {/* Counter Stats Group */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-slate-200 flex items-center gap-1.5 pb-3 border-b border-[#EDF3FA] dark:border-[#123361]">
            <Save size={16} className="text-emerald-500" /> Stats Counters
            Metrics
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-[#526680] dark:text-slate-300">
                Experience (e.g. 2 Years)
              </label>
              <input
                type="text"
                name="experienceYears"
                value={profile.stats.experienceYears}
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
                value={profile.stats.projectsCompleted}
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
                value={profile.stats.happyClients}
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
                value={profile.stats.successRate}
                onChange={handleStatsChange}
                required
                className={`${inputClass} text-center`}
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer hover:shadow-[#0084FF]/35 active:scale-99 transition-all disabled:opacity-50"
          >
            <Save size={16} />
            {isSaving ? "Saving..." : "Save Profile Config"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManageProfile;

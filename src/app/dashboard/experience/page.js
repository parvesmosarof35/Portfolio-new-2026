"use client";
import React, { useState } from "react";
import {
  useGetExperiencesQuery,
  useCreateExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,
} from "@/store/apiSlice";
import { Plus, Edit2, Trash2, Calendar, Briefcase, X } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ManageExperiences = () => {
  const { data: experiencesData, isLoading } = useGetExperiencesQuery();
  const [createExperience, { isLoading: isCreating }] =
    useCreateExperienceMutation();
  const [updateExperience, { isLoading: isUpdating }] =
    useUpdateExperienceMutation();
  const [deleteExperience, { isLoading: isDeleting }] =
    useDeleteExperienceMutation();

  const isSaving = isCreating || isUpdating;
  const experiences = Array.isArray(experiencesData) ? experiencesData : [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentExperience, setCurrentExperience] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [formData, setFormData] = useState({
    role: "",
    company: "",
    period: "",
    description: "",
  });

  const openAddModal = () => {
    setCurrentExperience(null);
    setFormData({
      role: "",
      company: "",
      period: "",
      description: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (exp) => {
    setCurrentExperience(exp);
    setFormData({
      role: exp.role || "",
      company: exp.company || "",
      period: exp.period || "",
      description: exp.description || "",
    });
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteExperience(deleteTargetId).unwrap();
      toast.success("Experience deleted!");
      setDeleteTargetId(null);
    } catch {
      toast.error("Failed to delete experience.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const expData = {
      role: formData.role,
      company: formData.company,
      period: formData.period,
      description: formData.description,
    };

    try {
      if (currentExperience) {
        await updateExperience({
          id: currentExperience.id || currentExperience._id,
          ...expData,
        }).unwrap();
        toast.success("Experience updated!");
      } else {
        await createExperience(expData).unwrap();
        toast.success("Experience created!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(
        "Failed to save experience: " + (err?.data?.message || "Server error")
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Work Experience ({experiences.length})
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Manage your career timeline roles and accomplishments.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer transition-all shrink-0"
        >
          <Plus size={15} />
          Add Experience
        </button>
      </div>

      {/* Visual Timeline Cards */}
      {isLoading ? (
        <div className="p-16 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-[#E2ECF7] dark:border-[#123361]">
          <div className="w-7 h-7 border-3 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#526680]">Loading experiences...</p>
        </div>
      ) : experiences.length === 0 ? (
        <div className="p-14 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-dashed border-[#DCE8F6] dark:border-[#123361] space-y-2">
          <Briefcase size={28} className="mx-auto text-[#94A8C4]" />
          <p className="text-sm font-bold text-[#041E42] dark:text-white">
            No work experiences configured
          </p>
          <p className="text-xs text-[#526680]">
            Click &quot;Add Experience&quot; to add your first role.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => {
            const expId = exp.id || exp._id;
            return (
              <div
                key={expId}
                className="p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm hover:border-[#0084FF]/40 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]">
                      <Calendar size={12} />
                      {exp.period}
                    </span>
                    <h3 className="text-base font-bold text-[#041E42] dark:text-white pt-1">
                      {exp.role}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526680] dark:text-slate-300">
                      <Briefcase size={13} className="text-[#0084FF]" />
                      {exp.company}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(exp)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF] hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(expId)}
                      className="p-2 rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      title="Delete Experience"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[#3B4F6B] dark:text-slate-300 leading-relaxed whitespace-pre-line pt-2 border-t border-[#EDF3FA] dark:border-[#123361]">
                  {exp.description}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div
            className="absolute inset-0 bg-[#041E42]/50 dark:bg-[#021329]/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-md p-6 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto z-10 animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#123361] pb-3">
              <h2 className="text-base font-black text-[#041E42] dark:text-white">
                {currentExperience
                  ? "Edit Experience Details"
                  : "Add Work Experience"}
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
                  Job Role / Position
                </label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. Full-Stack Developer"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Company Name
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. SparkTech Agency"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Employment Period
                </label>
                <input
                  type="text"
                  name="period"
                  value={formData.period}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. May 2025 - Present"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Job Description &amp; Accomplishments
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  className={`${fieldClass} resize-y`}
                  placeholder="Summarize key accomplishments and responsibilities..."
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
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl text-white bg-[#0084FF] hover:bg-[#006EE6] shadow shadow-[#0084FF]/25 cursor-pointer font-bold disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : currentExperience
                      ? "Save Changes"
                      : "Create Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Experience?"
        description="This career entry will be removed from your About and Home timelines."
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default ManageExperiences;

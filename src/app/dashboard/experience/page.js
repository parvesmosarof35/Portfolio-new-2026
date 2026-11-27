"use client";
import React, { useState } from "react";
import {
  useGetExperiencesQuery,
  useCreateExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,
} from "@/store/apiSlice";
import { Plus, Edit2, Trash2, Calendar, X } from "lucide-react";
import toast from "react-hot-toast";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ManageExperiences = () => {
  const { data: experiencesData, isLoading } = useGetExperiencesQuery();
  const [createExperience, { isLoading: isCreating }] =
    useCreateExperienceMutation();
  const [updateExperience, { isLoading: isUpdating }] =
    useUpdateExperienceMutation();
  const [deleteExperience] = useDeleteExperienceMutation();

  const isSaving = isCreating || isUpdating;
  const experiences = Array.isArray(experiencesData) ? experiencesData : [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentExperience, setCurrentExperience] = useState(null);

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

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this work experience?")) {
      try {
        await deleteExperience(id).unwrap();
        toast.success("Experience deleted successfully!");
      } catch {
        toast.error("Failed to delete experience.");
      }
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
        toast.success("Experience updated successfully!");
      } else {
        await createExperience(expData).unwrap();
        toast.success("Experience created successfully!");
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Experience Manager
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Configure your professional roles and career timeline entries.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/20 cursor-pointer transition-all shrink-0"
        >
          <Plus size={14} />
          Add Experience
        </button>
      </div>

      {/* Experience Table */}
      <div className="rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2ECF7] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329] text-[#526680] dark:text-slate-400 font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Role &amp; Company</th>
                <th className="px-6 py-4">Period</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3FA] dark:divide-[#123361] text-[#3B4F6B] dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center">
                    <div className="w-6 h-6 border-2 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-xs text-[#526680]">
                      Loading experiences...
                    </span>
                  </td>
                </tr>
              ) : experiences.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-10 text-center text-[#526680]"
                  >
                    No work experiences configured. Click Add Experience to get
                    started.
                  </td>
                </tr>
              ) : (
                experiences.map((exp) => {
                  const expId = exp.id || exp._id;
                  return (
                    <tr
                      key={expId}
                      className="hover:bg-[#F7FAFE] dark:hover:bg-[#09244A]/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-[#041E42] dark:text-white text-sm">
                          {exp.role}
                        </div>
                        <div className="text-[#526680] dark:text-slate-400 mt-0.5">
                          {exp.company}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#006EE6] dark:text-[#38A3FF]">
                          <Calendar size={12} />
                          {exp.period}
                        </span>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate" title={exp.description}>
                        {exp.description}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(exp)}
                            className="p-1.5 rounded-lg text-[#526680] hover:text-[#0084FF] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(expId)}
                            className="p-1.5 rounded-lg text-[#526680] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                            title="Delete"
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

      {/* Modal Form Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div
            className="absolute inset-0 bg-[#041E42]/45 dark:bg-[#021329]/75 backdrop-blur-sm"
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
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#526680] hover:text-[#041E42] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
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
                  placeholder="e.g. Lead Full-Stack Developer"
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
                  placeholder="e.g. 2024 - Present"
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
                  rows="4"
                  className={`${fieldClass} resize-y`}
                  placeholder="Summarize key accomplishments and technical responsibilities..."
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
                  className="px-5 py-2.5 rounded-xl text-white bg-[#0084FF] hover:bg-[#006EE6] shadow shadow-[#0084FF]/20 cursor-pointer font-bold disabled:opacity-50"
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
    </div>
  );
};

export default ManageExperiences;

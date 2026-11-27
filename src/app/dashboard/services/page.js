"use client";
import React, { useState } from "react";
import {
  useGetServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} from "@/store/apiSlice";
import { Plus, Edit2, Trash2, X, Wrench } from "lucide-react";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ICON_OPTIONS = [
  { name: "Code", label: "Web / Code" },
  { name: "LayoutDashboard", label: "Dashboard" },
  { name: "Server", label: "Backend" },
  { name: "Cloud", label: "Cloud / AWS" },
  { name: "Smartphone", label: "Mobile App" },
  { name: "Database", label: "Database" },
  { name: "Globe", label: "Fullstack" },
  { name: "Shield", label: "Security" },
  { name: "Cpu", label: "AI / Automation" },
  { name: "Figma", label: "UI / UX" },
  { name: "Settings", label: "DevOps" },
  { name: "Monitor", label: "Frontend" },
];

const ManageServices = () => {
  const { data: servicesData, isLoading } = useGetServicesQuery();
  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation();

  const isSaving = isCreating || isUpdating;
  const services = Array.isArray(servicesData) ? servicesData : [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    iconName: "Code",
    price: "",
  });

  const openAddModal = () => {
    setCurrentService(null);
    setFormData({
      title: "",
      description: "",
      iconName: "Code",
      price: "Starting at $300",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (service) => {
    setCurrentService(service);
    setFormData({
      title: service.title || "",
      description: service.description || "",
      iconName: service.iconName || "Code",
      price: service.price || "",
    });
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteService(deleteTargetId).unwrap();
      toast.success("Service deleted!");
      setDeleteTargetId(null);
    } catch {
      toast.error("Failed to delete service.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const serviceData = {
      title: formData.title,
      description: formData.description,
      iconName: formData.iconName,
      price: formData.price,
    };

    try {
      if (currentService) {
        await updateService({
          id: currentService.id || currentService._id,
          ...serviceData,
        }).unwrap();
        toast.success("Service updated!");
      } else {
        await createService(serviceData).unwrap();
        toast.success("Service created!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(
        "Failed to save service: " + (err?.data?.message || "Server error")
      );
    }
  };

  const renderIcon = (iconName, sizeClass = "h-5 w-5") => {
    const IconComp = Icons[iconName] || Icons.HelpCircle;
    return (
      <IconComp
        className={`${sizeClass} text-[#006EE6] dark:text-[#38A3FF]`}
      />
    );
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Services ({services.length})
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Configure your service offerings, icons, and starting prices.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer transition-all shrink-0"
        >
          <Plus size={16} />
          Add New Service
        </button>
      </div>

      {/* Services Cards Grid */}
      {isLoading ? (
        <div className="p-16 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-[#E2ECF7] dark:border-[#123361]">
          <div className="w-7 h-7 border-3 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#526680]">Loading services...</p>
        </div>
      ) : services.length === 0 ? (
        <div className="p-14 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-dashed border-[#DCE8F6] dark:border-[#123361] space-y-2">
          <Wrench size={28} className="mx-auto text-[#94A8C4]" />
          <p className="text-sm font-bold text-[#041E42] dark:text-white">
            No services added yet
          </p>
          <p className="text-xs text-[#526680]">
            Click &quot;Add New Service&quot; to showcase what you offer.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((service) => {
            const servId = service.id || service._id;
            return (
              <div
                key={servId}
                className="flex flex-col p-6 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm hover:shadow-lg hover:border-[#0084FF]/40 transition-all space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="p-3 rounded-xl bg-[#0084FF]/10 dark:bg-[#0084FF]/20">
                    {renderIcon(service.iconName, "h-6 w-6")}
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F1F6FC] dark:bg-[#09244A] text-[#006EE6] dark:text-[#38A3FF] border border-[#DCE8F6] dark:border-[#163B6E]">
                    {service.price}
                  </span>
                </div>

                <div className="flex-1 space-y-1.5">
                  <h3 className="text-base font-bold text-[#041E42] dark:text-white">
                    {service.title}
                  </h3>
                  <p className="text-xs text-[#526680] dark:text-slate-300 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#EDF3FA] dark:border-[#123361]">
                  <button
                    type="button"
                    onClick={() => openEditModal(service)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] hover:bg-[#0084FF] hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit2 size={13} /> Edit Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(servId)}
                    className="px-3 py-2 rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit/Add Service Modal with Visual Icon Picker */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[#041E42]/50 dark:bg-[#021329]/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-lg p-6 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto z-10 animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#123361] pb-3">
              <h2 className="text-base font-black text-[#041E42] dark:text-white">
                {currentService ? "Edit Service" : "Add New Service"}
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
                  Service Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. Full-Stack Web Development"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  className={`${fieldClass} resize-y`}
                  placeholder="Explain what clients receive..."
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#526680] dark:text-slate-300">
                  Pricing Label
                </label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. Starting at $300"
                />
              </div>

              <div className="space-y-2">
                <label className="font-bold text-[#526680] dark:text-slate-300 block">
                  Choose Icon
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const IconComp = Icons[opt.name] || Icons.Code;
                    const active = formData.iconName === opt.name;
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            iconName: opt.name,
                          }))
                        }
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                          active
                            ? "border-[#0084FF] bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]"
                            : "border-[#DCE8F6] dark:border-[#123361] bg-[#F7FAFE] dark:bg-[#021329] text-[#526680] dark:text-slate-300 hover:border-[#0084FF]/50"
                        }`}
                      >
                        <IconComp size={16} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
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
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl text-white bg-[#0084FF] hover:bg-[#006EE6] shadow shadow-[#0084FF]/25 cursor-pointer font-bold disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : currentService
                      ? "Save Changes"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Service?"
        description="This service card will be removed from your public Services page."
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default ManageServices;

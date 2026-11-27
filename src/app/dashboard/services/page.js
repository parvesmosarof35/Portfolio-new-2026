"use client";
import React, { useState } from "react";
import {
  useGetServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} from "@/store/apiSlice";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] dark:placeholder:text-slate-500 transition-colors";

const ManageServices = () => {
  const { data: servicesData, isLoading } = useGetServicesQuery();
  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();

  const isSaving = isCreating || isUpdating;
  const services = Array.isArray(servicesData) ? servicesData : [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState(null);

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

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this service?")) {
      try {
        await deleteService(id).unwrap();
        toast.success("Service deleted successfully!");
      } catch {
        toast.error("Failed to delete service.");
      }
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
        toast.success("Service updated successfully!");
      } else {
        await createService(serviceData).unwrap();
        toast.success("Service created successfully!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(
        "Failed to save service: " + (err?.data?.message || "Server error")
      );
    }
  };

  const renderIcon = (iconName) => {
    const IconComp = Icons[iconName];
    if (IconComp) {
      return <IconComp className="h-4 w-4 text-[#006EE6] dark:text-[#38A3FF]" />;
    }
    return (
      <Icons.HelpCircle className="h-4 w-4 text-[#006EE6] dark:text-[#38A3FF]" />
    );
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white">
            Services Manager
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Configure service cards dynamically displayed on your services and
            overview screens.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/20 cursor-pointer transition-all shrink-0"
        >
          <Plus size={16} />
          New Service
        </button>
      </div>

      {/* Services List Table */}
      <div className="bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-[#3B4F6B] dark:text-slate-300">
            <thead className="text-[11px] uppercase font-bold text-[#526680] dark:text-slate-400 bg-[#F7FAFE] dark:bg-[#021329] border-b border-[#E2ECF7] dark:border-[#123361]">
              <tr>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Pricing</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3FA] dark:divide-[#123361]">
              {isLoading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="w-6 h-6 border-2 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-xs text-[#526680]">
                      Loading services...
                    </span>
                  </td>
                </tr>
              ) : services.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-[#526680]">
                    No services configured. Click &quot;New Service&quot; to add one.
                  </td>
                </tr>
              ) : (
                services.map((service) => {
                  const servId = service.id || service._id;
                  return (
                    <tr
                      key={servId}
                      className="hover:bg-[#F7FAFE] dark:hover:bg-[#09244A]/50 transition-colors"
                    >
                      <td className="px-6 py-4 font-bold text-[#041E42] dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-lg bg-[#0084FF]/10 dark:bg-[#0084FF]/20 shrink-0">
                            {renderIcon(service.iconName)}
                          </div>
                          <span>{service.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-sm text-[#526680] dark:text-slate-300 leading-relaxed">
                        {service.description}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#006EE6] dark:text-[#38A3FF]">
                        {service.price}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(service)}
                            className="p-2 rounded-lg text-[#526680] dark:text-slate-400 hover:text-[#0084FF] hover:bg-[#F1F6FC] dark:hover:bg-[#09244A] transition-colors cursor-pointer"
                            title="Edit Service"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(servId)}
                            className="p-2 rounded-lg text-[#526680] dark:text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            title="Delete Service"
                          >
                            <Trash2 size={15} />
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

      {/* Edit/Add Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[#041E42]/45 dark:bg-[#021329]/75 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-md p-6 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-2xl space-y-4 z-10 animate-slide-up">
            <div className="flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#123361] pb-3">
              <h2 className="text-base font-black text-[#041E42] dark:text-white">
                {currentService ? "Edit Service" : "Add New Service"}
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
                  Service Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className={fieldClass}
                  placeholder="e.g. Next.js App Development"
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
                  placeholder="Explain offering specifications..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Icon Component
                  </label>
                  <select
                    name="iconName"
                    value={formData.iconName}
                    onChange={handleInputChange}
                    className={fieldClass}
                  >
                    <option value="Code">Code Symbol</option>
                    <option value="LayoutDashboard">Dashboard Grid</option>
                    <option value="Server">Backend Database</option>
                    <option value="Figma">Figma / Paint</option>
                    <option value="Settings">Gear settings</option>
                    <option value="Monitor">Monitor screen</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#526680] dark:text-slate-300">
                    Pricing Estimation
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
                    : currentService
                      ? "Save Changes"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageServices;

import mongoose from "mongoose";

const ProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: "Parves Mosarof" },
    title: { type: String, default: "Full-Stack Developer, MERN Stack Developer, DevOps Expert" },
    shortBio: { type: String, default: "" },
    aboutMe: { type: String, default: "" },
    workPhilosophy: { type: String, default: "" },
    skillsFrontend: { type: String, default: "" },
    skillsBackend: { type: String, default: "" },
    skillsDevops: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    facebook: { type: String, default: "" },
    github: { type: String, default: "" },
    location: { type: String, default: "Dhaka, Bangladesh" },
    resumeUrl: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    stats: {
      experienceYears: { type: String, default: "3+" },
      projectsCompleted: { type: String, default: "25+" },
      happyClients: { type: String, default: "20+" },
      successRate: { type: String, default: "99%" },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Profile || mongoose.model("Profile", ProfileSchema);

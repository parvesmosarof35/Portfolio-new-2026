import { connectDB } from "@/lib/mongodb";
import { DEFAULT_PROFILE, ensureSeeded } from "@/lib/seedData";
import { buildIdFilter, serializeDoc, serializeList } from "@/lib/serialize";
import Profile from "@/models/Profile";
import Project from "@/models/Project";
import Service from "@/models/Service";
import Experience from "@/models/Experience";

async function withDb(fn, fallback) {
  if (!process.env.DATABASE_URL) {
    return fallback;
  }

  try {
    await connectDB();
    await ensureSeeded();
    return await fn();
  } catch (error) {
    console.error("Database fetch error in getPublicData:", error?.message || error);
    return fallback;
  }
}

export async function getProfile() {
  return withDb(async () => {
    const profile = await Profile.findOne().lean();
    return serializeDoc(profile) || DEFAULT_PROFILE;
  }, DEFAULT_PROFILE);
}

export async function getProjects() {
  return withDb(async () => {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return serializeList(projects);
  }, []);
}

export async function getProjectById(id) {
  return withDb(async () => {
    const project = await Project.findOne(buildIdFilter(id)).lean();
    return serializeDoc(project);
  }, null);
}

export async function getServices() {
  return withDb(async () => {
    const services = await Service.find().sort({ createdAt: 1 }).lean();
    return serializeList(services);
  }, []);
}

export async function getExperiences() {
  return withDb(async () => {
    const experiences = await Experience.find().sort({ createdAt: -1 }).lean();
    return serializeList(experiences);
  }, []);
}

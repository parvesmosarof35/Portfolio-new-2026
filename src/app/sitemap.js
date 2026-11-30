import { getProjects } from "@/lib/getPublicData";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://parvesmosarof-l9hmcb-6ebc9d-72-61-73-189.sslip.io";

  const staticRoutes = ["", "/about", "/services", "/projects", "/contact"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: route === "" ? 1.0 : 0.8,
    })
  );

  const projects = await getProjects();
  const projectRoutes = (projects || []).map((p) => ({
    url: `${baseUrl}/project/${p.id || p._id}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}

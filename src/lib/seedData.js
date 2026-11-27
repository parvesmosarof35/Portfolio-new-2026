import bcrypt from "bcryptjs";
import User from "@/models/User";
import Profile from "@/models/Profile";
import Service from "@/models/Service";
import Project from "@/models/Project";
import Experience from "@/models/Experience";

export const DEFAULT_PROFILE = {
  name: "MD SYAD PARVES MOSAROF",
  title:
    "Full-Stack Developer, Backend Developer, Next.js Developer, NestJS / Node.js Developer, MERN Stack Developer",
  shortBio:
    "I'm a Full Stack Developer passionate about building scalable, high-performance web applications using Next.js, Node.js, NestJS, TypeScript, MongoDB, and PostgreSQL. I enjoy solving complex problems, designing clean architectures, and delivering secure, user-focused digital products.",
  aboutMe:
    "I am a passionate Full Stack Developer with professional experience building modern, scalable web applications. Currently, I work as a Junior Full-Stack Developer at SparkTech Agency (Betopia Group), where I develop production-ready SaaS products, e-commerce platforms, and enterprise web applications.\n\nMy primary expertise includes JavaScript, TypeScript, React.js, Next.js, Node.js, NestJS, Express.js, MongoDB, PostgreSQL, and Redis. I also have hands-on experience with AWS EC2, Docker, Nginx, PM2, Dokploy, and Vercel for deployment and infrastructure management.",
  workPhilosophy:
    "I believe great software is built through clean architecture, maintainable code, continuous learning, and attention to user experience. I focus on writing scalable solutions rather than quick fixes, ensuring every project is secure, efficient, and easy to maintain.",
  skillsFrontend:
    "JavaScript, TypeScript, React.js, Next.js, Redux Toolkit, TanStack Query, Tailwind CSS, shadcn/ui, HTML5, CSS3",
  skillsBackend:
    "Node.js, NestJS, Express.js, MongoDB, Mongoose, PostgreSQL, Redis, JWT, Socket.IO, REST API",
  skillsDevops:
    "Git, GitHub, Docker, AWS EC2, AWS S3, Nginx, PM2, Dokploy, Vercel, Cloudinary, Postman, VS Code, Linux",
  email: "parvesmosarof35@gmail.com",
  phone: "+8801516502364",
  whatsapp: "https://wa.link/jfgmad",
  linkedin: "https://www.linkedin.com/in/parves-mosarof/",
  facebook: "https://www.facebook.com/softdevparves/",
  github: "https://github.com/parvesmosarof35",
  location: "Dhaka,Bangladesh",
  resumeUrl:
    "https://res.cloudinary.com/dhxyjdrvr/image/upload/v1786878557/portfolio/resumes/uqrvqg3wwmi9wkqihc57.pdf",
  avatarUrl:
    "https://res.cloudinary.com/dhxyjdrvr/image/upload/v1786875123/portfolio/images/evmrys5oxgu98byazd20.png",
  stats: {
    experienceYears: "2 Years",
    projectsCompleted: "25",
    happyClients: "20+",
    successRate: "100%",
  },
};

const DEFAULT_SERVICES = [
  {
    id: "serv-1",
    title: "Full-Stack Web And Mobile Application Development",
    description:
      "End-to-end development of modern web applications using cutting-edge frameworks like Next.js and robust backend architectures. From database modeling to responsive UI/UX implementation, get a high-performance, scalable solution tailored to your business needs.",
    iconName: "Code",
    price: "Starting at $300",
  },
  {
    id: "serv-2",
    title: "E-Commerce Platform Development",
    description:
      "Build fast, secure, and conversion-optimized online stores. Features include secure payment gateways, inventory management, dynamic product filtering, and a seamless checkout experience designed to maximize sales.",
    iconName: "LayoutDashboard",
    price: "Starting at $200",
  },
  {
    id: "serv-3",
    title: "Scalable Backend & Microservices",
    description:
      "Architecting secure, high-performance server-side solutions, RESTful/GraphQL APIs, and microservices. Includes database optimization, JWT authentication, and real-time data synchronization using technologies like Node.js, Express, and MongoDB.",
    iconName: "Server",
    price: "Starting at $200",
  },
  {
    id: "serv-4",
    title: "AWS, Docker & Cloud Deployment",
    description:
      "Streamline your software delivery pipeline with containerization (Docker) and scalable cloud infrastructure (AWS). Ensure high availability, automated deployments, and enterprise-grade security for your applications.",
    iconName: "Settings",
    price: "Starting at $100",
  },
];

const DEFAULT_PROJECTS = [
  {
    id: "proj-1",
    title: "CopyrightChecker.de – Social Media Risk Analysis SaaS",
    description:
      "SaaS platform protecting companies, agencies, and creators from copyright infringement fines on Instagram and TikTok with zero-login public URL scanning and PayPal integration.",
    type: "client",
    category: "Fullstack",
    techStack: ["Next.js", "React", "Node.js", "Tailwind CSS", "PostgreSQL", "PayPal API"],
    liveUrl: "https://copyrightchecker.de/en",
    githubUrl: "",
    githubBackendUrl: "",
    imageUrl:
      "https://res.cloudinary.com/dhxyjdrvr/image/upload/v1786881394/portfolio/images/ltb7kdsu6g8jgeevcitt.png",
    images: [
      "https://res.cloudinary.com/dhxyjdrvr/image/upload/v1786881394/portfolio/images/ltb7kdsu6g8jgeevcitt.png",
    ],
    videoUrl: "",
    status: "Completed",
    date: "2025-12",
  },
];

const DEFAULT_EXPERIENCES = [
  {
    id: "exp-1",
    role: "Full-Stack Developer",
    company: "SparkTech Agency",
    period: "May 2025 – Present",
    description:
      "Architected and deployed full-stack web applications using Next.js, NestJS, Express.js, Docker, Nginx, and AWS EC2.",
  },
  {
    id: "exp-2",
    role: "Frontend Developer",
    company: "Mesh Projukti, Bangladesh",
    period: "Nov 2023 – Feb 2024",
    description:
      "Developed e-commerce platforms and internal web tools with Next.js, React, TypeScript, and Tailwind CSS.",
  },
];

export async function ensureSeeded() {
  if (globalThis.__portfolioSeededDone) return;

  if (!globalThis.__portfolioSeedPromise) {
    globalThis.__portfolioSeedPromise = (async () => {
      const adminEmail = (
        process.env.SUPER_ADMIN_EMAIL || "parvesmosarof2@gmail.com"
      )
        .trim()
        .toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD || "password123";

      const [userCount, profileCount, serviceCount, projectCount, expCount] =
        await Promise.all([
          User.countDocuments(),
          Profile.countDocuments(),
          Service.countDocuments(),
          Project.countDocuments(),
          Experience.countDocuments(),
        ]);

      if (userCount === 0) {
        const passwordHash = await bcrypt.hash(adminPassword, 10);
        await User.create({
          username: adminEmail,
          email: adminEmail,
          password: passwordHash,
          role: "super_admin",
        });
      }

      if (profileCount === 0) {
        await Profile.create(DEFAULT_PROFILE);
      }

      if (serviceCount === 0) {
        await Service.insertMany(DEFAULT_SERVICES);
      }

      if (projectCount === 0) {
        await Project.insertMany(DEFAULT_PROJECTS);
      }

      if (expCount === 0) {
        await Experience.insertMany(DEFAULT_EXPERIENCES);
      }

      globalThis.__portfolioSeededDone = true;
    })().catch((err) => {
      globalThis.__portfolioSeedPromise = null;
      throw err;
    });
  }

  return globalThis.__portfolioSeedPromise;
}

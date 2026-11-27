import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Download,
  Zap,
  Rocket,
  Eye,
  Calendar,
  Briefcase,
} from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import { Typewriter, CountUp } from "@/components/ClientAnimations";
import { optimizeImage } from "@/lib/optimizeImage";
import {
  getProfile,
  getProjects,
  getServices,
  getExperiences,
} from "@/lib/getPublicData";

const Home = async () => {
  const [profileData, projectsData, servicesData, experiencesData] =
    await Promise.all([
      getProfile(),
      getProjects(),
      getServices(),
      getExperiences(),
    ]);

  const profile = profileData || {};
  const featuredProjects = (projectsData || []).slice(0, 4);
  const services = (servicesData || []).slice(0, 3);
  const experiences = experiencesData || [];

  const stats = [
    {
      value: profile.stats?.experienceYears || "5+",
      label: "Years of Experience",
    },
    {
      value:
        profile.stats?.projectsCompleted || `${projectsData?.length || 0}+`,
      label: "Projects Completed",
    },
    {
      value: profile.stats?.happyClients || "30+",
      label: "Happy Clients",
    },
    {
      value: profile.stats?.successRate || "99%",
      label: "Satisfaction Rate",
    },
  ];

  return (
    <div className="w-full bg-white dark:bg-[#021329] text-[#041E42] dark:text-slate-100 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pb-28 bg-gradient-to-b from-white via-[#F9FCFF] to-white dark:from-[#021329] dark:via-[#041A36] dark:to-[#021329]">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-[#0084FF]/10 dark:bg-[#0084FF]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/10 w-96 h-96 bg-[#041E42]/5 dark:bg-[#38A3FF]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
            {/* Info Column */}
            <div className="flex-1 text-center lg:text-left space-y-6 max-w-2xl lg:max-w-none animate-slide-up">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] border border-[#0084FF]/25">
                <Zap size={12} className="fill-[#0084FF] text-[#0084FF]" /> Available for Hire
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#041E42] dark:text-white">
                Hi, I'm{" "}
                <span className="bg-gradient-to-r from-[#041E42] via-[#006EE6] to-[#0084FF] dark:from-[#38A3FF] dark:to-[#0084FF] text-transparent bg-clip-text">
                  {profile.name}
                </span>
              </h1>

              <h2 className="text-xl sm:text-2xl font-bold text-[#3B4F6B] dark:text-slate-300 min-h-[40px]">
                <Typewriter
                  texts={
                    profile.title
                      ? profile.title
                          .split(",")
                          .map((r) => r.trim())
                          .filter(Boolean)
                      : [
                          "Full-Stack Developer",
                          "React Native Developer",
                          "DevOps Expert",
                          "Software Engineer",
                          "MERN Stack Developer",
                        ]
                  }
                />
              </h2>

              <p className="text-base sm:text-lg text-[#526680] dark:text-slate-300 leading-relaxed">
                {profile.shortBio}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  href="/contact"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-lg shadow-[#0084FF]/25 hover:shadow-[#0084FF]/35 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Hire Me
                  <ArrowRight size={16} />
                </Link>
                {profile.resumeUrl && (
                  <>
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold bg-white dark:bg-[#051B38] text-[#041E42] dark:text-slate-200 hover:bg-[#F4F8FD] dark:hover:bg-[#09244A] border border-[#DCE8F6] dark:border-[#123361] hover:border-[#0084FF]/40 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                    >
                      <Eye
                        size={16}
                        className="text-[#0084FF] dark:text-[#38A3FF]"
                      />
                      View Resume
                    </a>
                    <a
                      href={
                        profile.resumeUrl.includes("cloudinary.com")
                          ? profile.resumeUrl.replace(
                              "/upload/",
                              "/upload/fl_attachment/",
                            )
                          : `${profile.resumeUrl}?download=true`
                      }
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold bg-white dark:bg-[#051B38] text-[#041E42] dark:text-slate-200 hover:bg-[#F4F8FD] dark:hover:bg-[#09244A] border border-[#DCE8F6] dark:border-[#123361] hover:border-[#0084FF]/40 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                    >
                      <Download size={16} className="text-[#041E42] dark:text-[#38A3FF]" />
                      Download CV
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Avatar Column */}
            <div className="flex-1 flex justify-center items-center relative animate-fade-in w-full min-h-[420px] sm:min-h-[520px] py-12">
              {/* Soft Ambient Background Blur Glow */}
              <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#0084FF]/20 to-[#041E42]/10 blur-3xl pointer-events-none z-0" />

              {/* Composition Container */}
              <div className="relative w-64 h-72 sm:w-80 sm:h-[360px] flex justify-center items-center">
                {/* Layer 1: Spin Glow Ring (Brand Electric Blue Aura) */}
                <div className="absolute inset-[-8px] sm:inset-[-12px] rounded-[3.25rem] bg-gradient-to-tr from-[#0084FF] via-[#38A3FF] to-[#041E42] blur-xl opacity-35 dark:opacity-45 animate-[spin_15s_linear_infinite] z-0" />

                {/* Layer 2: Outer Rotating Dashed Orbit Ring */}
                <div className="absolute w-[112%] h-[112%] rounded-[3.5rem] border border-dashed border-[#0084FF]/30 dark:border-[#38A3FF]/30 animate-[spin_50s_linear_infinite] z-0 pointer-events-none" />

                {/* Layer 3: Tech Grid Dot Matrix Backdrop */}
                <div
                  className="absolute w-40 h-40 sm:w-56 sm:h-56 -right-6 sm:-right-10 -top-6 sm:-top-8 z-0 opacity-35 dark:opacity-20 text-[#0084FF] dark:text-[#38A3FF]"
                  style={{
                    backgroundImage:
                      "radial-gradient(currentColor 2px, transparent 2px)",
                    backgroundSize: "16px 16px",
                  }}
                />

                {/* Layer 4: Interactive Floating Tech Badges */}
                {/* Badge 1: Top-Left */}
                <div className="absolute -left-10 sm:-left-16 top-[20%] z-20 px-4 py-2 rounded-2xl bg-white/95 dark:bg-[#051B38]/90 backdrop-blur-md border border-[#DCE8F6] dark:border-[#163B6E] shadow-xl shadow-[#041E42]/8 flex items-center gap-2 animate-[float_5s_ease-in-out_infinite] pointer-events-none">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#041E42] dark:text-slate-200 tracking-wide whitespace-nowrap">
                    <Zap size={13} className="text-[#0084FF] fill-[#0084FF]/20" /> Full-Stack
                  </span>
                </div>

                {/* Badge 2: Bottom-Right */}
                <div className="absolute -right-8 sm:-right-14 bottom-[20%] z-20 px-4 py-2 rounded-2xl bg-white/95 dark:bg-[#051B38]/90 backdrop-blur-md border border-[#DCE8F6] dark:border-[#163B6E] shadow-xl shadow-[#041E42]/8 flex items-center gap-1.5 animate-[float-reverse_6s_ease-in-out_infinite] pointer-events-none">
                  <Rocket size={13} className="text-[#0084FF] fill-[#0084FF]/20" />
                  <span className="text-[10px] sm:text-xs font-bold text-[#041E42] dark:text-slate-200 tracking-wide whitespace-nowrap">
                    AWS &amp; DevOps
                  </span>
                </div>

                {/* Layer 5: Main Avatar Card (Squircle Card Layout) */}
                <div className="relative z-10 w-full h-full rounded-[2.75rem] overflow-hidden border-[6px] border-white dark:border-[#021329] shadow-2xl shadow-[#0084FF]/15 hover:scale-[1.03] hover:rotate-1 transition-all duration-500 group cursor-pointer bg-[#F1F6FC] dark:bg-[#051B38]">
                  {profile.avatarUrl ? (
                    <Image
                      src={optimizeImage(profile.avatarUrl, 500)}
                      alt={profile.name || "Avatar"}
                      fill
                      sizes="(max-width: 640px) 256px, 320px"
                      className="object-cover object-center group-hover:scale-108 transition-transform duration-700"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full bg-[#E2ECF7] dark:bg-[#09244A] animate-pulse" />
                  )}
                  {/* Overlay Gradient on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041E42]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="bg-[#F7FAFE] dark:bg-[#051B38]/55 backdrop-blur-sm py-10 border-y border-[#E2ECF7] dark:border-[#123361] transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-[#DCE8F6] dark:divide-[#123361]">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center p-4 pt-0 md:pt-4"
              >
                <span className="text-3xl sm:text-4xl font-extrabold text-[#006EE6] dark:text-[#38A3FF]">
                  <CountUp value={stat.value} />
                </span>
                <span className="text-xs sm:text-sm text-[#526680] dark:text-slate-300 font-semibold mt-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-20 sm:py-24 bg-white dark:bg-[#021329]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#041E42] dark:text-white sm:text-4xl">
                Featured Projects
              </h2>
              <p className="text-sm sm:text-base text-[#526680] dark:text-slate-300">
                A selection of personal creations and client solutions I've
                developed.
              </p>
            </div>
            <Link
              href="/projects"
              className="flex items-center gap-1 text-sm font-bold text-[#006EE6] dark:text-[#38A3FF] hover:text-[#0058BD] dark:hover:text-[#66B8FF] transition-colors group cursor-pointer"
            >
              View All Projects
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id || project._id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Services Section preview */}
      <section className="py-20 sm:py-24 bg-[#F7FAFE] dark:bg-[#041833] border-t border-[#E2ECF7] dark:border-[#123361] transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#041E42] dark:text-white sm:text-4xl">
              Professional Services
            </h2>
            <p className="text-base text-[#526680] dark:text-slate-300">
              I provide high-quality services to help businesses and start-ups
              scale their technical operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service) => (
              <div
                key={service.id || service._id}
                className="flex flex-col p-6 rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38]/90 shadow-sm hover:shadow-xl hover:shadow-[#0084FF]/10 hover:border-[#0084FF]/40 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] flex items-center justify-center font-bold mb-4">
                  <Zap size={22} className="fill-[#0084FF]/15" />
                </div>
                <h3 className="text-lg font-bold text-[#041E42] dark:text-slate-100 mb-2">
                  {service.title}
                </h3>
                <p className="text-sm text-[#526680] dark:text-slate-300 flex-1 leading-relaxed">
                  {service.description}
                </p>
                <span className="text-xs font-bold text-[#006EE6] dark:text-[#38A3FF] mt-4 block">
                  {service.price}
                </span>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-white bg-[#041E42] hover:bg-[#072C5E] dark:bg-[#0084FF] dark:hover:bg-[#006EE6] shadow-md transition-all cursor-pointer"
            >
              See Detailed Services
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Experience Timeline Section */}
      <section className="py-20 sm:py-24 bg-white dark:bg-[#021329] transition-colors border-t border-[#E2ECF7] dark:border-[#123361]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#041E42] dark:text-white sm:text-4xl">
              Professional Experience
            </h2>
            <p className="text-base text-[#526680] dark:text-slate-300">
              A brief timeline of my professional roles and journey.
            </p>
          </div>

          <div className="relative border-l-2 border-[#D6E6FA] dark:border-[#163B6E] ml-4 sm:ml-8 space-y-10">
            {experiences.map((item) => (
              <div key={item.id || item._id} className="relative pl-6 sm:pl-8">
                {/* Timeline Dot */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#0084FF] border-4 border-white dark:border-[#021329] shadow" />

                <div className="space-y-1 text-left">
                  <span className="flex items-center gap-1.5 text-xs text-[#006EE6] dark:text-[#38A3FF] font-bold">
                    <Calendar size={12} />
                    {item.period}
                  </span>
                  <h3 className="text-lg font-bold text-[#041E42] dark:text-slate-100">
                    {item.role}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#526680] dark:text-slate-300">
                    <Briefcase size={13} className="text-[#0084FF]" />
                    {item.company}
                  </span>
                  <p className="text-sm text-[#526680] dark:text-slate-300 mt-2 leading-relaxed max-w-2xl">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-[#041E42] dark:text-white hover:bg-[#F4F8FD] dark:hover:bg-[#09244A] border border-[#DCE8F6] dark:border-[#123361] transition-all cursor-pointer"
            >
              Learn More About Me
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Collaboration Call to Action */}
      <section className="py-20 bg-gradient-to-br from-[#021530] via-[#042147] to-[#07346E] text-white text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#0084FF]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Have a project in mind? Let's build it together.
          </h2>
          <p className="text-slate-200 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            I am currently accepting freelance contracts and consulting
            engagements. Reach out to discuss how I can help bring your ideas to
            life.
          </p>
          <div className="pt-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-sm font-bold bg-[#0084FF] text-white hover:bg-[#006EE6] hover:scale-102 active:scale-98 transition-all cursor-pointer shadow-xl shadow-[#0084FF]/30"
            >
              Start a Conversation
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

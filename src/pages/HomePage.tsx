import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Layers,
  Mail,
  MessageCircle,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { fetchProjects } from '../services/dataService';
import type { BuildType, Project } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import {
  CONTACT_EMAIL,
  WHATSAPP_DISPLAY,
  getMailtoUrl,
  getWhatsAppUrl,
} from '../utils/contact';

export function HomePage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Interactive Hero Finder state
  const [audience, setAudience] = useState<'Business' | 'Student'>('Business');
  const [buildType, setBuildType] = useState<BuildType>('Ready-Made');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((list) => {
        if (active) setProjects(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredProjects = projects.slice(0, 6);

  const handleFinderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('audience', audience);
    params.set('type', buildType);
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    navigate(`/projects?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-drafting-grid border-b border-[#E2DFD7]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight text-[#14171C] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                Custom apps &amp; ready-made software built to ship fast.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4F5866] sm:text-lg">
                4ropex Enterprise builds custom web and mobile applications for
                growing businesses, and delivers complete, documented ready-made
                projects for college students and startups.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/custom-build"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Start a Custom Build
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD7] bg-white px-5 py-3 text-sm font-semibold text-[#14171C] transition-colors hover:border-[#14171C]/40"
                >
                  Browse All Projects
                </Link>
                <a
                  href={getWhatsAppUrl(
                    'Hi 4ropex Enterprise, I want to discuss a custom or ready-made project.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-3 text-sm font-semibold text-[#047857] transition-colors hover:bg-[#059669] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4F5866]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  Full source code &amp; deployment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  Live client &amp; student tracking panel
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  Firebase-backed reliability
                </span>
              </div>
            </div>

            {/* Interactive Project Finder & Instant Scope Card */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleFinderSubmit}
                className="rounded-xl border border-[#E2DFD7] bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-4">
                  <h2 className="text-base font-bold text-[#14171C]">
                    Find Your Project Path
                  </h2>
                  <span className="font-mono-data text-xs text-[#4F5866]">
                    {projects.length} BUILDS LIVE
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14171C]">
                      I am a
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAudience('Business')}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                          audience === 'Business'
                            ? 'border-[#14171C] bg-[#14171C] text-white'
                            : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866] hover:text-[#14171C]'
                        }`}
                      >
                        <Building2 className="h-4 w-4" />
                        Business Client
                      </button>
                      <button
                        type="button"
                        onClick={() => setAudience('Student')}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                          audience === 'Student'
                            ? 'border-[#14171C] bg-[#14171C] text-white'
                            : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866] hover:text-[#14171C]'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4" />
                        Student
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#14171C]">
                      What do you need?
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBuildType('Ready-Made')}
                        className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                          buildType === 'Ready-Made'
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8]'
                            : 'border-[#E2DFD7] bg-white text-[#4F5866] hover:text-[#14171C]'
                        }`}
                      >
                        Ready-Made App
                      </button>
                      <button
                        type="button"
                        onClick={() => setBuildType('Custom Build')}
                        className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                          buildType === 'Custom Build'
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8]'
                            : 'border-[#E2DFD7] bg-white text-[#4F5866] hover:text-[#14171C]'
                        }`}
                      >
                        Custom Build
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="hero-search"
                      className="block text-xs font-semibold text-[#14171C]"
                    >
                      Keyword or tech stack (optional)
                    </label>
                    <div className="relative mt-2">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4F5866]" />
                      <input
                        id="hero-search"
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="e.g. Flutter, AI, Billing, Attendance..."
                        className="w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] py-2.5 pl-9 pr-3 text-sm text-[#14171C] placeholder:text-[#4F5866]/70 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#14171C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    Show Matching Projects
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Track Value Proposition: Business Clients vs Students */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2DFD7] bg-white p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8]">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#14171C]">
                  For Business Clients &amp; Startups
                </h2>
                <p className="text-xs font-medium text-[#4F5866]">
                  Custom Web Platforms, Android/Flutter Apps &amp; Ready-Made SaaS
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#4F5866]">
              Launch your digital product without agency bloat. Pick a
              ready-made app to go live in days with your branding, or commission
              a custom web/mobile build with dedicated admin dashboards and
              Firebase cloud backend.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/custom-build"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14171C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Request Custom Quote
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/projects?audience=Business"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] px-4 py-2 text-xs font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                Explore Business Apps
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2DFD7] bg-white p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#059669]/10 text-[#047857]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#14171C]">
                  For Engineering &amp; CS Students
                </h2>
                <p className="text-xs font-medium text-[#4F5866]">
                  Final-Year Projects, Source Code, Reports &amp; Viva Prep
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#4F5866]">
              Stand out in your minor or major project evaluation with clean,
              working full-stack and AI/ML applications. Every student package
              includes complete source code, architecture diagrams, synopsis
              documentation, and 1-on-1 setup walkthrough.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/projects?audience=Student"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857]"
              >
                Browse Student Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/portal"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] px-4 py-2 text-xs font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                Open Student Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Showcase */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#14171C] sm:text-3xl">
              Projects We Build &amp; Ready-Made Releases
            </h2>
            <p className="mt-1.5 text-sm text-[#4F5866]">
              Every build listed below is production-tested and available for
              ready-made licensing or custom adaptation.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            <Layers className="h-4 w-4" />
            View full catalog ({projects.length})
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-xl border border-[#E2DFD7] bg-white p-6"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* Direct Contact Strip */}
      <section className="border-t border-[#E2DFD7] bg-[#14171C] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Need a custom app or student project delivered this week?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#CBD5E1]">
              Reach out directly to our engineering desk for pricing, live demos,
              or custom requirement scoping.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={getWhatsAppUrl(
                'Hi 4ropex Enterprise, I would like to discuss a project.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <a
              href={getMailtoUrl(
                'Project Inquiry — 4ropex Enterprise',
                'Hi 4ropex Enterprise,\n\nI am interested in:'
              )}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Mail className="h-4 w-4" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

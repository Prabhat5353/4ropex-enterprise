import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, PlusCircle, RotateCcw } from 'lucide-react';
import { fetchProjects } from '../services/dataService';
import type { AudienceType, BuildType, Project, ProjectCategory } from '../types';
import { ProjectCard } from '../components/ProjectCard';

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Web App',
  'Mobile App',
  'SaaS',
  'Student Project',
  'AI & Automation',
];

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<'All' | ProjectCategory>(
    (searchParams.get('category') as ProjectCategory) || 'All'
  );
  const [buildType, setBuildType] = useState<'All' | BuildType>(
    (searchParams.get('type') as BuildType) || 'All'
  );
  const [audience, setAudience] = useState<'All' | AudienceType>(
    (searchParams.get('audience') as AudienceType) || 'All'
  );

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

  const filteredProjects = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (buildType !== 'All' && p.buildType !== buildType) return false;
      if (
        audience !== 'All' &&
        p.audience !== audience &&
        p.audience !== 'Both'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, queryText, category, buildType, audience]);

  const resetFilters = () => {
    setQueryText('');
    setCategory('All');
    setBuildType('All');
    setAudience('All');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#14171C]">
            All Projects &amp; Ready-Made Apps
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4F5866]">
            Browse every custom build case study and ready-made application
            engineered by 4ropex Enterprise. Filter by audience, stack, or
            delivery type.
          </p>
        </div>
        <Link
          to="/custom-build"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          <PlusCircle className="h-4 w-4" />
          Request Custom Build
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4F5866]" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by project name, code (4RX-101), or tech..."
              className="w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] py-2.5 pl-9 pr-3 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by build type"
              value={buildType}
              onChange={(e) => setBuildType(e.target.value as 'All' | BuildType)}
              className="w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm font-medium text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Ready-Made">Ready-Made</option>
              <option value="Custom Build">Custom Build</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value as 'All' | AudienceType)}
              className="w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm font-medium text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            >
              <option value="All">All Audiences</option>
              <option value="Business">Business Clients</option>
              <option value="Student">Students</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-between gap-2">
            <span className="font-mono-data text-xs text-[#4F5866]">
              {filteredProjects.length} RESULT{filteredProjects.length === 1 ? '' : 'S'}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] px-3 py-2 text-xs font-semibold text-[#4F5866] hover:bg-[#F7F6F2] hover:text-[#14171C]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E2DFD7] pt-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#14171C] text-white'
                  : 'bg-[#F7F6F2] text-[#4F5866] hover:bg-[#EFEDE6] hover:text-[#14171C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-xl border border-[#E2DFD7] bg-white"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#E2DFD7] bg-white p-12 text-center">
          <h2 className="text-lg font-bold text-[#14171C]">
            No matching projects found
          </h2>
          <p className="mt-2 text-sm text-[#4F5866]">
            Try clearing your filters, or commission a custom build tailored to
            your exact requirements.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-[#E2DFD7] px-4 py-2 text-sm font-semibold text-[#14171C]"
            >
              Clear Filters
            </button>
            <Link
              to="/custom-build"
              className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white"
            >
              Request Custom Build
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}

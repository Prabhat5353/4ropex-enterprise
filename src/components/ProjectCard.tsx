import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, ExternalLink, MessageCircle } from 'lucide-react';
import type { Project } from '../types';
import { formatInr, getWhatsAppUrl } from '../utils/contact';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const isReadyMade = project.buildType === 'Ready-Made';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#E2DFD7] bg-white p-6 transition-colors hover:border-[#14171C]/35">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-data text-xs font-medium text-[#4F5866]">
            {project.code}
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                isReadyMade
                  ? 'bg-[#059669]/10 text-[#047857]'
                  : 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
              }`}
            >
              {project.buildType}
            </span>
            <span className="rounded-md border border-[#E2DFD7] bg-[#F7F6F2] px-2 py-0.5 text-xs font-medium text-[#4F5866]">
              {project.audience === 'Both' ? 'Client & Student' : project.audience}
            </span>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-bold leading-snug text-[#14171C]">
          <Link to={`/projects/${project.id}`} className="hover:text-[#1D4ED8]">
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#4F5866]">
          {project.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-[#E2DFD7] bg-[#F7F6F2] px-2 py-0.5 font-mono-data text-[11px] text-[#14171C]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-[#E2DFD7] pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="block text-[11px] font-medium text-[#4F5866]">
              {isReadyMade ? 'Ready-Made License' : 'Starting Estimate'}
            </span>
            <span className="font-mono-data text-lg font-bold text-[#14171C]">
              {formatInr(project.priceInr)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-[#4F5866]">
            <Clock className="h-3.5 w-3.5" />
            <span className="tabular-nums">{project.deliveryDays}d delivery</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Link
            to={`/projects/${project.id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#14171C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Inspect &amp; Order
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open live deployed demo"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 text-xs font-semibold text-[#14171C] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              Demo
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <a
            href={getWhatsAppUrl(
              `Hi 4ropex Enterprise, I am interested in ${project.title} (${project.code}).`
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${project.title} on WhatsApp`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] text-[#047857] transition-colors hover:border-[#059669] hover:bg-[#059669] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

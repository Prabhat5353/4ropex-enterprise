import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { createOrder, fetchProjects } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import type { Project } from '../types';
import { formatInr, getMailtoUrl, getWhatsAppUrl } from '../utils/contact';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((list) => {
        if (active) {
          const found = list.find((p) => p.id === id) || null;
          setProject(found);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (!user) {
      navigate(`/login?redirect=/projects/${project.id}`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await createOrder({
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName,
        userPhone: phone.trim() || 'Not provided',
        userRole: user.accountType,
        requestType: project.buildType,
        projectId: project.id,
        projectTitle: project.title,
        category: project.category,
        budgetRange: formatInr(project.priceInr),
        timeline: `${project.deliveryDays} Days`,
        requirements:
          notes.trim() ||
          `Requesting ${project.buildType} package for ${project.title} (${project.code}).`,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl border border-[#E2DFD7] bg-white" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#14171C]">Project Not Found</h1>
        <p className="mt-2 text-sm text-[#4F5866]">
          The requested project may have been archived or moved.
        </p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#14171C] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F5866] hover:text-[#14171C]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects Catalog
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Main Spec Sheet */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[#E2DFD7] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-data rounded bg-[#F7F6F2] px-2.5 py-1 text-xs font-semibold text-[#14171C]">
                {project.code}
              </span>
              <span
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  project.buildType === 'Ready-Made'
                    ? 'bg-[#059669]/10 text-[#047857]'
                    : 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
                }`}
              >
                {project.buildType}
              </span>
              <span className="rounded border border-[#E2DFD7] px-2.5 py-1 text-xs font-medium text-[#4F5866]">
                {project.category}
              </span>
              <span className="rounded border border-[#E2DFD7] px-2.5 py-1 text-xs font-medium text-[#4F5866]">
                For {project.audience === 'Both' ? 'Clients & Students' : project.audience}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#14171C] sm:text-3xl">
              {project.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#4F5866]">
              {project.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] p-4">
              <div>
                <span className="block text-xs font-medium text-[#4F5866]">
                  {project.buildType === 'Ready-Made'
                    ? 'Ready-Made Package Price'
                    : 'Starting Build Estimate'}
                </span>
                <span className="mt-1 block font-mono-data text-2xl font-bold text-[#14171C]">
                  {formatInr(project.priceInr)}
                </span>
              </div>
              <div>
                <span className="block text-xs font-medium text-[#4F5866]">
                  Estimated Delivery
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 font-mono-data text-xl font-bold text-[#14171C]">
                  <Clock className="h-4 w-4 text-[#1D4ED8]" />
                  {project.deliveryDays} Days
                </span>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#14171C]">
                Included Features &amp; Deliverables
              </h2>
              <ul className="mt-3 space-y-2.5">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-[#14171C]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#14171C]">
                Technology Stack
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-1 font-mono-data text-xs font-medium text-[#14171C]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {project.demoUrl && (
              <div className="mt-8 border-t border-[#E2DFD7] pt-5">
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:underline"
                >
                  Open Live Demo Preview
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Order / Inquiry Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-[#E2DFD7] bg-white p-6">
            <h2 className="text-lg font-bold text-[#14171C]">
              Order or Customize This Project
            </h2>
            <p className="mt-1 text-sm text-[#4F5866]">
              Submit your request to track progress in your Client &amp; Student
              Portal, or message us directly on WhatsApp.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-lg border border-[#059669]/30 bg-[#059669]/10 p-5">
                <h3 className="text-sm font-bold text-[#047857]">
                  Request Submitted Successfully
                </h3>
                <p className="mt-1 text-sm text-[#14171C]">
                  Your inquiry for <strong>{project.title}</strong> is now in
                  your portal with status <strong>Pending Review</strong>.
                </p>
                <Link
                  to="/portal"
                  className="mt-4 inline-flex items-center rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857]"
                >
                  Track in Client Panel
                </Link>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="mt-5 space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-semibold text-[#14171C]"
                  >
                    WhatsApp / Phone Number
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-semibold text-[#14171C]"
                  >
                    Customization Notes / College Requirements
                  </label>
                  <textarea
                    id="order-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us if you need branding changes, extra features, or student synopsis/PPT..."
                    className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {user
                    ? submitting
                      ? 'Submitting Request...'
                      : 'Submit Order Request'
                    : 'Sign In & Submit Request'}
                </button>
              </form>
            )}

            <div className="mt-6 space-y-2.5 border-t border-[#E2DFD7] pt-5">
              <a
                href={getWhatsAppUrl(
                  `Hi 4ropex Enterprise, I want to order/discuss ${project.title} (${project.code}) listed at ${formatInr(project.priceInr)}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-2.5 text-sm font-semibold text-[#047857] hover:bg-[#059669] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Instant WhatsApp Inquiry
              </a>
              <a
                href={getMailtoUrl(
                  `Inquiry: ${project.title} (${project.code})`,
                  `Hi 4ropex Enterprise,\n\nI am interested in ${project.title} (${project.code}).\n\nNotes:\n`
                )}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-4 py-2.5 text-sm font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                <Mail className="h-4 w-4 text-[#1D4ED8]" />
                Email 4ropexenterprise@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

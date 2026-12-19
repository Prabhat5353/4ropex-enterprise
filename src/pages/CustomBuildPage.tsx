import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  MessageCircle,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/dataService';
import type { ProjectCategory } from '../types';
import { getWhatsAppUrl } from '../utils/contact';

const CATEGORIES: ProjectCategory[] = [
  'Web App',
  'Mobile App',
  'SaaS',
  'Student Project',
  'AI & Automation',
];

export function CustomBuildPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'Client' | 'Student'>(
    user?.accountType || 'Client'
  );
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [projectTitle, setProjectTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web App');
  const [budgetRange, setBudgetRange] = useState('₹15,000 – ₹35,000');
  const [timeline, setTimeline] = useState('1–2 Weeks');
  const [requirements, setRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=/custom-build');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await createOrder({
        userId: user.uid,
        userEmail: email.trim() || user.email,
        userName: name.trim() || user.displayName,
        userPhone: phone.trim(),
        userRole: role,
        requestType: 'Custom Build',
        projectTitle: projectTitle.trim(),
        category,
        budgetRange,
        timeline,
        requirements: requirements.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit custom brief.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummary = `Hi 4ropex Enterprise, I need a Custom Build.\nRole: ${role}\nTitle: ${projectTitle || 'Custom App/Web'}\nCategory: ${category}\nBudget: ${budgetRange}\nTimeline: ${timeline}\nRequirements: ${requirements}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E2DFD7] pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#14171C]">
          Commission a Custom App or Web Build
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4F5866]">
          Share your scope below. Your brief is stored in your Client &amp;
          Student Portal so you can track milestones, demo links, and delivery
          status in real time.
        </p>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-xl border border-[#059669]/30 bg-white p-8">
          <div className="flex items-center gap-3 text-[#047857]">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="text-xl font-bold">
              Custom Build Brief Saved to Portal
            </h2>
          </div>
          <p className="mt-3 text-sm text-[#4F5866]">
            We received your specification for{' '}
            <strong className="text-[#14171C]">{projectTitle}</strong>. Our
            team will review it and update your portal status shortly.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/portal"
              className="rounded-lg bg-[#14171C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              View in Client &amp; Student Panel
            </Link>
            <a
              href={getWhatsAppUrl(whatsappSummary)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-2.5 text-sm font-semibold text-[#047857]"
            >
              <MessageCircle className="h-4 w-4" />
              Also Ping on WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-xl border border-[#E2DFD7] bg-white p-6 sm:p-8"
        >
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#14171C]">
                Account Type
              </label>
              <div className="mt-2 grid max-w-md grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole('Client');
                    setBudgetRange('₹15,000 – ₹35,000');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    role === 'Client'
                      ? 'border-[#14171C] bg-[#14171C] text-white'
                      : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866]'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Business Client
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('Student');
                    setCategory('Student Project');
                    setBudgetRange('₹3,500 – ₹8,000');
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    role === 'Student'
                      ? 'border-[#14171C] bg-[#14171C] text-white'
                      : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866]'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Student Project
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="cb-name"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Your Name
              </label>
              <input
                id="cb-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cb-phone"
                className="block text-xs font-semibold text-[#14171C]"
              >
                WhatsApp / Phone Number
              </label>
              <input
                id="cb-phone"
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
                htmlFor="cb-email"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Email Address
              </label>
              <input
                id="cb-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cb-category"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Project Category
              </label>
              <select
                id="cb-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="cb-title"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Project Title
              </label>
              <input
                id="cb-title"
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g. Clinic Appointment & Billing App, or AI Smart Traffic Capstone"
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cb-budget"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Estimated Budget
              </label>
              <select
                id="cb-budget"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              >
                <option value="₹3,500 – ₹8,000">₹3,500 – ₹8,000 (Student / MVP)</option>
                <option value="₹8,000 – ₹15,000">₹8,000 – ₹15,000</option>
                <option value="₹15,000 – ₹35,000">₹15,000 – ₹35,000</option>
                <option value="₹35,000 – ₹75,000+">₹35,000 – ₹75,000+</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="cb-timeline"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Target Timeline
              </label>
              <select
                id="cb-timeline"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              >
                <option value="2–4 Days (Urgent)">2–4 Days (Urgent)</option>
                <option value="1–2 Weeks">1–2 Weeks</option>
                <option value="3–4 Weeks">3–4 Weeks</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="cb-req"
                className="block text-xs font-semibold text-[#14171C]"
              >
                Detailed Requirements &amp; Features
              </label>
              <textarea
                id="cb-req"
                rows={5}
                required
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe user roles, key screens, payment/Firebase needs, or college submission guidelines..."
                className="mt-1.5 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DFD7] pt-6">
            <a
              href={getWhatsAppUrl(whatsappSummary)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-2.5 text-sm font-semibold text-[#047857] hover:bg-[#059669] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Send Directly on WhatsApp
            </a>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {user
                ? submitting
                  ? 'Saving Brief...'
                  : 'Submit to Portal'
                : 'Sign In & Submit Brief'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

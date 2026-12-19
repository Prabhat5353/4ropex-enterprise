import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  FolderKanban,
  Inbox,
  MessageCircle,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createProject,
  deleteOrder,
  deleteProject,
  fetchAllOrders,
  fetchProjects,
  seedProjectsToFirestore,
  updateOrder,
} from '../services/dataService';
import type {
  AudienceType,
  BuildType,
  OrderStatus,
  Project,
  ProjectCategory,
  ProjectOrder,
} from '../types';
import { formatInr, getWhatsAppUrl } from '../utils/contact';

const STATUS_OPTIONS: OrderStatus[] = [
  'Pending Review',
  'In Progress',
  'Demo Ready',
  'Completed',
];

export function AdminPanelPage() {
  const { user, isAdmin, isDemoMode, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<'orders' | 'projects'>('orders');

  const [projects, setProjects] = useState<Project[]>([]);
  const [orders, setOrders] = useState<ProjectOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // New project form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [code, setCode] = useState('4RX-107');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web App');
  const [buildType, setBuildType] = useState<BuildType>('Ready-Made');
  const [audience, setAudience] = useState<AudienceType>('Both');
  const [priceInr, setPriceInr] = useState('9999');
  const [deliveryDays, setDeliveryDays] = useState('3');
  const [techStackText, setTechStackText] = useState('React, TypeScript, Firebase');
  const [featuresText, setFeaturesText] = useState(
    'Full source code, Admin dashboard, Deployment setup'
  );
  const [demoUrl, setDemoUrl] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pList, oList] = await Promise.all([
        fetchProjects(),
        fetchAllOrders(),
      ]);
      setProjects(pList);
      setOrders(oList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAdmin, authLoading]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-xl border border-[#E2DFD7] bg-white" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#14171C]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#4F5866]">
            Sign in with an authorized admin account (`admins/{'{uid}'}` in
            Firestore or Demo Admin Console) to manage projects and client
            orders.
          </p>
          <Link
            to="/login?redirect=/admin"
            className="mt-6 inline-flex rounded-lg bg-[#14171C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await createProject({
      code: code.trim() || '4RX-NEW',
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim() || summary.trim(),
      category,
      buildType,
      audience,
      priceInr: Number(priceInr) || 0,
      deliveryDays: Number(deliveryDays) || 3,
      techStack: techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      demoUrl: demoUrl.trim(),
      featured: true,
      status: buildType === 'Ready-Made' ? 'Available' : 'Case Study',
    });
    setProjects((prev) => [created, ...prev]);
    setTitle('');
    setSummary('');
    setDescription('');
    setDemoUrl('');
    setShowAddForm(false);
    setNotice(`Added "${created.title}" to catalog.`);
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setNotice('Project removed from catalog.');
  };

  const handleSeedFirestore = async () => {
    const count = await seedProjectsToFirestore();
    await loadAll();
    setNotice(`Synced ${count} starter projects.`);
  };

  const handleOrderUpdate = async (
    id: string,
    updates: { status?: OrderStatus; adminNotes?: string; deliverableUrl?: string }
  ) => {
    await updateOrder(id, updates);
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...updates } : o))
    );
    setNotice('Order updated.');
  };

  const handleDeleteOrder = async (id: string) => {
    await deleteOrder(id);
    setOrders((prev) => prev.filter((o) => o.id !== id));
    setNotice('Order deleted.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#14171C] sm:text-3xl">
            4ropex Admin Console
          </h1>
          <p className="mt-1 text-sm text-[#4F5866]">
            Manage built projects, ready-made pricing, and client/student
            orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'orders'
                ? 'bg-[#14171C] text-white'
                : 'border border-[#E2DFD7] bg-white text-[#4F5866]'
            }`}
          >
            <Inbox className="h-4 w-4" />
            Orders &amp; Inquiries ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'projects'
                ? 'bg-[#14171C] text-white'
                : 'border border-[#E2DFD7] bg-white text-[#4F5866]'
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            Projects Catalog ({projects.length})
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-4">
          <span className="text-xs font-medium text-[#4F5866]">
            Total Built Projects
          </span>
          <span className="mt-1 block font-mono-data text-2xl font-bold text-[#14171C]">
            {projects.length}
          </span>
        </div>
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-4">
          <span className="text-xs font-medium text-[#4F5866]">
            Total Orders / Leads
          </span>
          <span className="mt-1 block font-mono-data text-2xl font-bold text-[#14171C]">
            {orders.length}
          </span>
        </div>
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-4">
          <span className="text-xs font-medium text-[#4F5866]">
            Pending Review
          </span>
          <span className="mt-1 block font-mono-data text-2xl font-bold text-amber-700">
            {orders.filter((o) => o.status === 'Pending Review').length}
          </span>
        </div>
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-4">
          <span className="text-xs font-medium text-[#4F5866]">
            Backend Mode
          </span>
          <span className="mt-1 block font-mono-data text-sm font-bold text-[#1D4ED8]">
            {isDemoMode ? 'LOCAL DEMO' : 'FIREBASE LIVE'}
          </span>
        </div>
      </div>

      {notice && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-2.5 text-xs font-semibold text-[#047857]">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-xl border border-[#E2DFD7] bg-white" />
      ) : tab === 'orders' ? (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#E2DFD7] bg-white p-10 text-center text-sm text-[#4F5866]">
              No client or student inquiries yet.
            </div>
          ) : (
            orders.map((order) => (
              <OrderAdminRow
                key={order.id}
                order={order}
                onUpdate={handleOrderUpdate}
                onDelete={handleDeleteOrder}
              />
            ))
          )}
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-4 w-4" />
              {showAddForm ? 'Close Form' : 'Add New Project'}
            </button>

            <button
              type="button"
              onClick={() => void handleSeedFirestore()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD7] bg-white px-4 py-2.5 text-xs font-semibold text-[#14171C] hover:bg-[#F7F6F2]"
            >
              <Database className="h-4 w-4 text-[#059669]" />
              Seed Starter Catalog
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateProject}
              className="mt-5 rounded-xl border border-[#E2DFD7] bg-white p-6"
            >
              <h2 className="text-base font-bold text-[#14171C]">
                Publish Project to Catalog
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Project Code
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. EduTrack College Portal"
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ProjectCategory)
                    }
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  >
                    <option value="Web App">Web App</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="SaaS">SaaS</option>
                    <option value="Student Project">Student Project</option>
                    <option value="AI & Automation">AI &amp; Automation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Build Type
                  </label>
                  <select
                    value={buildType}
                    onChange={(e) => setBuildType(e.target.value as BuildType)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  >
                    <option value="Ready-Made">Ready-Made</option>
                    <option value="Custom Build">Custom Build</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) =>
                      setAudience(e.target.value as AudienceType)
                    }
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  >
                    <option value="Both">Client &amp; Student</option>
                    <option value="Business">Business Client</option>
                    <option value="Student">Student</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Delivery (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Live Demo URL (optional)
                  </label>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Short Summary
                  </label>
                  <input
                    type="text"
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="One-sentence pitch shown on catalog cards"
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={techStackText}
                    onChange={(e) => setTechStackText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#14171C]">
                    Included Features (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-[#14171C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Save Project
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 overflow-hidden rounded-xl border border-[#E2DFD7] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2DFD7] bg-[#F7F6F2] text-xs font-semibold text-[#4F5866]">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Audience</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7]">
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F7F6F2]/60">
                      <td className="px-4 py-3 font-mono-data text-xs text-[#4F5866]">
                        {p.code}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#14171C]">
                        <Link to={`/projects/${p.id}`} className="hover:text-[#1D4ED8]">
                          {p.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs">{p.buildType}</td>
                      <td className="px-4 py-3 text-xs">{p.audience}</td>
                      <td className="px-4 py-3 font-mono-data text-xs font-semibold">
                        {formatInr(p.priceInr)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteProject(p.id)}
                          aria-label={`Delete ${p.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4F5866] hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderAdminRow({
  order,
  onUpdate,
  onDelete,
}: {
  order: ProjectOrder;
  onUpdate: (
    id: string,
    updates: { status?: OrderStatus; adminNotes?: string; deliverableUrl?: string }
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [adminNotes, setAdminNotes] = useState(order.adminNotes || '');
  const [deliverableUrl, setDeliverableUrl] = useState(order.deliverableUrl || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(order.id, { status, adminNotes, deliverableUrl });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E2DFD7] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-data text-xs text-[#4F5866]">
              {order.id}
            </span>
            <span className="rounded bg-[#1D4ED8]/10 px-2 py-0.5 text-xs font-semibold text-[#1D4ED8]">
              {order.userRole}
            </span>
            <span className="rounded bg-[#F7F6F2] px-2 py-0.5 text-xs font-medium text-[#4F5866]">
              {order.requestType}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold text-[#14171C]">
            {order.projectTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[#4F5866]">
            {order.userName} &bull; {order.userEmail} &bull; {order.userPhone}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={getWhatsAppUrl(
              `Hi ${order.userName}, update from 4ropex Enterprise on "${order.projectTitle}": Status is ${status}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-3 py-1.5 text-xs font-semibold text-[#047857]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => void onDelete(order.id)}
            aria-label={`Delete order ${order.id}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2DFD7] text-[#4F5866] hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-[#4F5866]">{order.requirements}</p>

      <div className="mt-4 grid gap-3 border-t border-[#E2DFD7] pt-4 md:grid-cols-12">
        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-[#4F5866]">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-2.5 py-2 text-xs font-semibold text-[#14171C]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-semibold text-[#4F5866]">
            Deliverable / Demo URL
          </label>
          <input
            type="url"
            value={deliverableUrl}
            onChange={(e) => setDeliverableUrl(e.target.value)}
            placeholder="https://demo-or-drive-link..."
            className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-2.5 py-2 text-xs text-[#14171C]"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-[#4F5866]">
            Client-Visible Progress Note
          </label>
          <input
            type="text"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Milestone update..."
            className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-2.5 py-2 text-xs text-[#14171C]"
          />
        </div>

        <div className="flex items-end md:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="w-full rounded-lg bg-[#14171C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Update'}
          </button>
        </div>
      </div>
    </div>
  );
}

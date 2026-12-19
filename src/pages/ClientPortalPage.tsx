import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  MessageCircle,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserOrders } from '../services/dataService';
import type { OrderStatus, ProjectOrder } from '../types';
import { getWhatsAppUrl } from '../utils/contact';

function statusBadge(status: OrderStatus): string {
  switch (status) {
    case 'Completed':
      return 'bg-[#059669]/10 text-[#047857] border-[#059669]/25';
    case 'Demo Ready':
      return 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/25';
    case 'In Progress':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-[#F7F6F2] text-[#4F5866] border-[#E2DFD7]';
  }
}

export function ClientPortalPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<ProjectOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await fetchUserOrders(user.uid);
      setOrders(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      void loadOrders();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-xl border border-[#E2DFD7] bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-xl border border-[#E2DFD7] bg-white p-8">
          <h1 className="text-2xl font-bold text-[#14171C]">
            Client &amp; Student Panel
          </h1>
          <p className="mt-2 text-sm text-[#4F5866]">
            Sign in to view your custom build requests, ready-made app orders,
            progress notes, and deliverable links.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/login?redirect=/portal"
              className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              Sign In to Portal
            </Link>
            <Link
              to="/projects"
              className="rounded-lg border border-[#E2DFD7] px-5 py-2.5 text-sm font-semibold text-[#14171C]"
            >
              Browse Projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#14171C] sm:text-3xl">
            {user.accountType} Portal — {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-[#4F5866]">
            Signed in as <span className="font-mono-data">{user.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] bg-white px-3.5 py-2 text-xs font-semibold text-[#14171C] hover:bg-[#F7F6F2]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/custom-build"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Custom Request
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-xl border border-[#E2DFD7] bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E2DFD7] bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-[#14171C]">
            No project requests yet
          </h2>
          <p className="mt-2 text-sm text-[#4F5866]">
            Order a ready-made application from our catalog or submit a custom
            build brief to start tracking here.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/projects"
              className="rounded-lg border border-[#E2DFD7] px-4 py-2 text-sm font-semibold text-[#14171C]"
            >
              Browse Catalog
            </Link>
            <Link
              to="/custom-build"
              className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white"
            >
              Request Custom Build
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-[#E2DFD7] bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-data text-xs text-[#4F5866]">
                      {order.id}
                    </span>
                    <span className="rounded bg-[#F7F6F2] px-2 py-0.5 text-xs font-medium text-[#4F5866]">
                      {order.requestType}
                    </span>
                    <span className="rounded bg-[#F7F6F2] px-2 py-0.5 text-xs font-medium text-[#4F5866]">
                      {order.category}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[#14171C]">
                    {order.projectTitle}
                  </h2>
                </div>

                <span
                  className={`rounded-md border px-3 py-1 text-xs font-semibold ${statusBadge(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <p className="mt-3 text-sm text-[#4F5866]">{order.requirements}</p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#4F5866]">
                <span>
                  Budget: <strong className="text-[#14171C]">{order.budgetRange}</strong>
                </span>
                <span>
                  Timeline: <strong className="text-[#14171C]">{order.timeline}</strong>
                </span>
              </div>

              {order.adminNotes && (
                <div className="mt-4 rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] p-3.5 text-xs text-[#14171C]">
                  <span className="font-bold">4ropex Studio Update: </span>
                  {order.adminNotes}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E2DFD7] pt-4">
                {order.deliverableUrl && (
                  <a
                    href={order.deliverableUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14171C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Open Deliverable / Demo
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <a
                  href={getWhatsAppUrl(
                    `Hi 4ropex Enterprise, checking status for my order "${order.projectTitle}" (${order.id}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-3.5 py-2 text-xs font-semibold text-[#047857]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Message Team on WhatsApp
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

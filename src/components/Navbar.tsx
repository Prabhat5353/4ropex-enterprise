import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  UserCircle2,
  LogOut,
  TerminalSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getWhatsAppUrl } from '../utils/contact';

export function Navbar() {
  const { user, isAdmin, isDemoMode, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#14171C] text-white'
        : 'text-[#4F5866] hover:text-[#14171C] hover:bg-[#EFEDE6]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD7] bg-[#F7F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14171C] text-white transition-transform group-hover:scale-[1.03]">
            <TerminalSquare className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-[#14171C]">
              4ropex Enterprise
            </span>
            <span className="block font-mono-data text-[11px] text-[#4F5866]">
              APP &amp; WEB FOUNDRY
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <NavLink to="/" end className={navLinkClass}>
            Overview
          </NavLink>
          <NavLink to="/projects" className={navLinkClass}>
            Projects Catalog
          </NavLink>
          <NavLink to="/custom-build" className={navLinkClass}>
            Custom Build
          </NavLink>
          <NavLink to="/portal" className={navLinkClass}>
            Client &amp; Student Panel
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isDemoMode && (
            <span
              title="Running with local storage demo data. Add Firebase keys to .env.local for live cloud sync."
              className="rounded-md border border-[#E2DFD7] bg-white px-2.5 py-1 font-mono-data text-[11px] font-medium text-[#4F5866]"
            >
              DEMO MODE
            </span>
          )}

          <a
            href={getWhatsAppUrl(
              'Hi 4ropex Enterprise, I want to discuss a custom app/web or ready-made project.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-3 py-1.5 text-sm font-semibold text-[#047857] transition-colors hover:bg-[#059669] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={isAdmin ? '/admin' : '/portal'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] bg-white px-3 py-1.5 text-sm font-medium text-[#14171C] hover:border-[#14171C]/30"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
                ) : (
                  <UserCircle2 className="h-4 w-4 text-[#4F5866]" />
                )}
                <span className="max-w-[120px] truncate">{user.displayName}</span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DFD7] bg-white text-[#4F5866] transition-colors hover:bg-[#EFEDE6] hover:text-[#14171C]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2DFD7] bg-white text-[#14171C] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2DFD7] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Overview
            </NavLink>
            <NavLink to="/projects" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Projects Catalog
            </NavLink>
            <NavLink to="/custom-build" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Custom Build
            </NavLink>
            <NavLink to="/portal" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Client &amp; Student Panel
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Admin Panel
              </NavLink>
            )}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E2DFD7] pt-4">
            <a
              href={getWhatsAppUrl('Hi 4ropex Enterprise, I want to discuss a project.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-4 py-2.5 text-sm font-semibold text-[#047857]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp (+91 6262515277)
            </a>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  void logout();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2DFD7] px-4 py-2.5 text-sm font-semibold text-[#14171C]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.displayName})
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Sign In to Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

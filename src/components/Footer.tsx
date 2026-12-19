import { Link } from 'react-router-dom';
import { Mail, MessageCircle, TerminalSquare } from 'lucide-react';
import {
  CONTACT_EMAIL,
  WHATSAPP_DISPLAY,
  getMailtoUrl,
  getWhatsAppUrl,
} from '../utils/contact';

export function Footer() {
  return (
    <footer className="border-t border-[#E2DFD7] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14171C] text-white">
                <TerminalSquare className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-[#14171C]">
                4ropex Enterprise
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4F5866]">
              Custom-built web &amp; mobile applications for businesses, plus
              ready-made software &amp; documented final-year projects for
              students.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={getMailtoUrl(
                  'Project Inquiry — 4ropex Enterprise',
                  'Hi 4ropex Enterprise team,\n\nI would like to discuss a project:\n'
                )}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                <Mail className="h-3.5 w-3.5 text-[#1D4ED8]" />
                {CONTACT_EMAIL}
              </a>
              <a
                href={getWhatsAppUrl('Hi 4ropex Enterprise, I have a project inquiry.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#059669]/30 bg-[#059669]/10 px-3.5 py-2 text-xs font-semibold text-[#047857] hover:bg-[#059669] hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#14171C]">
              Offerings
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4F5866]">
              <li>
                <Link to="/projects?type=Ready-Made" className="hover:text-[#14171C]">
                  Ready-Made Apps
                </Link>
              </li>
              <li>
                <Link to="/custom-build" className="hover:text-[#14171C]">
                  Custom App &amp; Web Build
                </Link>
              </li>
              <li>
                <Link to="/projects?audience=Student" className="hover:text-[#14171C]">
                  Student Capstone Projects
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#14171C]">
                  All Built Projects
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#14171C]">
              Portals &amp; Backend
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4F5866]">
              <li>
                <Link to="/portal" className="hover:text-[#14171C]">
                  Client &amp; Student Tracking Panel
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#14171C]">
                  Admin Management Console
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#14171C]">
                  Sign In / Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E2DFD7] pt-6 text-xs text-[#4F5866] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} 4ropex Enterprise. All rights reserved.</p>
          <p className="font-mono-data">
            Powered by Firebase Auth &amp; Cloud Firestore
          </p>
        </div>
      </div>
    </footer>
  );
}

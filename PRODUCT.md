# PRODUCT.md — 4ropex Enterprise

## Brand & Contact
- **Brand Name**: 4ropex Enterprise (derived from contact email `4ropexenterprise@gmail.com`)
- **Contact Email**: `4ropexenterprise@gmail.com`
- **WhatsApp**: `+91 6262515277` (`https://wa.me/916262515277`)

## Core Purpose
A dual-audience software studio & digital product storefront designed to attract:
1. **Business Clients**: Looking for custom-built mobile apps, web applications, SaaS platforms, or ready-made software solutions to launch quickly.
2. **Students (College / Final-Year / Capstone)**: Looking for ready-made or custom-tailored academic software projects (Web, Android/Flutter, AI/ML, Full-Stack) with source code, documentation, and mentorship/setup support.

## Core Offerings
- **Custom Build App & Web**: Tailored web apps, mobile apps, dashboards, and full-stack systems built from scratch.
- **Ready-Made Apps**: Pre-built, battle-tested applications available for immediate purchase/customization (for startups, local businesses, and students).
- **Project Showcase**: Complete catalog of all projects built by 4ropex Enterprise, filterable by category (Web App, Mobile App, SaaS, Student Project, AI/Automation), type (Custom / Ready-Made), and tech stack.

## Surfaces & Panels
1. **Public Storefront & Showcase** (`/`, `/projects`, `/projects/:id`, `/custom-build`):
   - Hero & value proposition for both Clients and Students.
   - Filterable catalog of all built projects (Ready-Made & Custom Case Studies) with live preview/tech stack/pricing or quote CTA, direct WhatsApp & Email inquiry, and "Request Custom Build" / "Buy Ready-Made" actions.
2. **Client & Student Panel** (`/portal`, `/login`):
   - Firebase Authentication (Email/Password & Google Sign-In).
   - Submit custom project requests / ready-made app purchase inquiries.
   - Track project status (`Pending Review`, `In Progress`, `Demo Ready`, `Completed`), view milestones, download/access deliverables or links, and message/contact via WhatsApp or Email.
3. **Admin Panel** (`/admin`):
   - Protected by Firebase Auth + Admin role (`admins` collection / role check in Firestore & Security Rules).
   - Full CRUD for **Projects Catalog** (add, edit, delete, toggle Ready-Made vs. Custom Showcase, featured status, tech stack, pricing, demo URL).
   - Manage **Client & Student Inquiries / Orders** (view all requests, update status, add admin notes/deliverable URLs, filter by client/student).
   - Dashboard metrics (total projects, active orders, pending inquiries, ready-made vs. custom breakdown).

## Technical Stack & Backend
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + React Router + Lucide Icons.
- **Backend & Storage**: Firebase (Authentication, Cloud Firestore, Firebase Hosting).
- **Security**: Production-grade `firestore.rules` separating public project catalog reads, authenticated client/student own-order reads/creates, and admin-only catalog/status management.

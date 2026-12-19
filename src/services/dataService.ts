import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { SEED_PROJECTS } from '../data/seedProjects';
import type { OrderStatus, Project, ProjectOrder } from '../types';

const PROJECTS_KEY = '4ropex_projects_v1';
const ORDERS_KEY = '4ropex_orders_v1';

const SEED_ORDERS: ProjectOrder[] = [
  {
    id: 'ord-demo-101',
    userId: 'demo-client-01',
    userEmail: 'client@example.com',
    userName: 'Aarav Mehta',
    userPhone: '9876543210',
    userRole: 'Client',
    requestType: 'Custom Build',
    projectTitle: 'B2B Wholesale Ordering Portal',
    category: 'Web App',
    budgetRange: '₹25,000 – ₹45,000',
    timeline: '2–3 Weeks',
    requirements: 'Need dealer login, bulk CSV order upload, and GST invoice PDF export.',
    status: 'In Progress',
    adminNotes: 'Database schema and dealer auth completed. Working on GST PDF module.',
    deliverableUrl: 'https://4ropexenterprise.web.app',
    createdAt: '2026-12-10T09:30:00.000Z',
  },
  {
    id: 'ord-demo-102',
    userId: 'demo-student-01',
    userEmail: 'student@college.edu',
    userName: 'Riya Sharma',
    userPhone: '9123456789',
    userRole: 'Student',
    requestType: 'Ready-Made',
    projectId: 'prj-campus-ai-lms',
    projectTitle: 'CampusPulse Smart Attendance & LMS',
    category: 'Student Project',
    budgetRange: '₹4,500 (Ready-Made)',
    timeline: '2 Days',
    requirements: 'Final year B.Tech CSE project with synopsis, PPT, and live Firebase setup.',
    status: 'Demo Ready',
    adminNotes: 'Source code zip and IEEE report uploaded. Viva walkthrough scheduled.',
    deliverableUrl: 'https://4ropexenterprise.web.app',
    createdAt: '2026-12-14T14:15:00.000Z',
  },
];

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function loadLocalProjects(): Project[] {
  const raw = localStorage.getItem(PROJECTS_KEY);
  if (!raw) {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(SEED_PROJECTS));
    return SEED_PROJECTS;
  }
  try {
    return JSON.parse(raw) as Project[];
  } catch {
    return SEED_PROJECTS;
  }
}

function saveLocalProjects(projects: Project[]): void {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

function loadLocalOrders(): ProjectOrder[] {
  const raw = localStorage.getItem(ORDERS_KEY);
  if (!raw) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(SEED_ORDERS));
    return SEED_ORDERS;
  }
  try {
    return JSON.parse(raw) as ProjectOrder[];
  } catch {
    return SEED_ORDERS;
  }
}

function saveLocalOrders(orders: ProjectOrder[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export async function fetchProjects(): Promise<Project[]> {
  if (!isFirebaseConfigured || !db) {
    return loadLocalProjects();
  }
  try {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return SEED_PROJECTS;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        code: data.code || '4RX-000',
        title: data.title || '',
        summary: data.summary || '',
        description: data.description || '',
        category: data.category || 'Web App',
        buildType: data.buildType || 'Ready-Made',
        audience: data.audience || 'Both',
        priceInr: Number(data.priceInr ?? 0),
        deliveryDays: Number(data.deliveryDays ?? 3),
        techStack: Array.isArray(data.techStack) ? data.techStack : [],
        features: Array.isArray(data.features) ? data.features : [],
        demoUrl: data.demoUrl || '',
        featured: Boolean(data.featured),
        status: data.status === 'Case Study' ? 'Case Study' : 'Available',
        createdAt: toIsoString(data.createdAt),
        updatedAt: data.updatedAt ? toIsoString(data.updatedAt) : undefined,
      } satisfies Project;
    });
  } catch {
    return SEED_PROJECTS;
  }
}

export async function createProject(
  input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Project> {
  if (!isFirebaseConfigured || !db) {
    const projects = loadLocalProjects();
    const created: Project = {
      ...input,
      id: `prj-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    saveLocalProjects([created, ...projects]);
    return created;
  }

  const ref = await addDoc(collection(db, 'projects'), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return {
    ...input,
    id: ref.id,
    createdAt: new Date().toISOString(),
  };
}

export async function updateProject(
  id: string,
  updates: Partial<Omit<Project, 'id' | 'createdAt'>>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const projects = loadLocalProjects().map((p) =>
      p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    );
    saveLocalProjects(projects);
    return;
  }

  await updateDoc(doc(db, 'projects', id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const projects = loadLocalProjects().filter((p) => p.id !== id);
    saveLocalProjects(projects);
    return;
  }
  await deleteDoc(doc(db, 'projects', id));
}

export async function seedProjectsToFirestore(): Promise<number> {
  if (!isFirebaseConfigured || !db) {
    saveLocalProjects(SEED_PROJECTS);
    return SEED_PROJECTS.length;
  }
  let count = 0;
  for (const project of SEED_PROJECTS) {
    const { id, ...rest } = project;
    await setDoc(doc(db, 'projects', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }
  return count;
}

export async function fetchUserOrders(userId: string): Promise<ProjectOrder[]> {
  if (!isFirebaseConfigured || !db) {
    return loadLocalOrders().filter((o) => o.userId === userId);
  }
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapOrderDoc(d.id, d.data()));
}

export async function fetchAllOrders(): Promise<ProjectOrder[]> {
  if (!isFirebaseConfigured || !db) {
    return loadLocalOrders();
  }
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapOrderDoc(d.id, d.data()));
}

export async function createOrder(
  input: Omit<ProjectOrder, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<ProjectOrder> {
  if (!isFirebaseConfigured || !db) {
    const orders = loadLocalOrders();
    const created: ProjectOrder = {
      ...input,
      id: `ord-${Date.now()}`,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };
    saveLocalOrders([created, ...orders]);
    return created;
  }

  const ref = await addDoc(collection(db, 'orders'), {
    ...input,
    status: 'Pending Review',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return {
    ...input,
    id: ref.id,
    status: 'Pending Review',
    createdAt: new Date().toISOString(),
  };
}

export async function updateOrder(
  id: string,
  updates: {
    status?: OrderStatus;
    adminNotes?: string;
    deliverableUrl?: string;
  }
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const orders = loadLocalOrders().map((o) =>
      o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
    );
    saveLocalOrders(orders);
    return;
  }
  await updateDoc(doc(db, 'orders', id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteOrder(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const orders = loadLocalOrders().filter((o) => o.id !== id);
    saveLocalOrders(orders);
    return;
  }
  await deleteDoc(doc(db, 'orders', id));
}

function mapOrderDoc(id: string, data: Record<string, unknown>): ProjectOrder {
  return {
    id,
    userId: String(data.userId || ''),
    userEmail: String(data.userEmail || ''),
    userName: String(data.userName || ''),
    userPhone: String(data.userPhone || ''),
    userRole: data.userRole === 'Student' ? 'Student' : 'Client',
    requestType: data.requestType === 'Ready-Made' ? 'Ready-Made' : 'Custom Build',
    projectId: data.projectId ? String(data.projectId) : undefined,
    projectTitle: String(data.projectTitle || ''),
    category: (data.category as ProjectOrder['category']) || 'Web App',
    budgetRange: String(data.budgetRange || ''),
    timeline: String(data.timeline || ''),
    requirements: String(data.requirements || ''),
    status: (data.status as OrderStatus) || 'Pending Review',
    adminNotes: data.adminNotes ? String(data.adminNotes) : '',
    deliverableUrl: data.deliverableUrl ? String(data.deliverableUrl) : '',
    createdAt: toIsoString(data.createdAt),
    updatedAt: data.updatedAt ? toIsoString(data.updatedAt) : undefined,
  };
}

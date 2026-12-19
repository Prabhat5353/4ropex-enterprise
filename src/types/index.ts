export type ProjectCategory =
  | 'Web App'
  | 'Mobile App'
  | 'SaaS'
  | 'Student Project'
  | 'AI & Automation';

export type BuildType = 'Ready-Made' | 'Custom Build';

export type AudienceType = 'Business' | 'Student' | 'Both';

export type OrderStatus =
  | 'Pending Review'
  | 'In Progress'
  | 'Demo Ready'
  | 'Completed';

export interface Project {
  id: string;
  code: string;
  title: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  buildType: BuildType;
  audience: AudienceType;
  priceInr: number;
  deliveryDays: number;
  techStack: string[];
  features: string[];
  demoUrl?: string;
  featured: boolean;
  status: 'Available' | 'Case Study';
  createdAt: string;
  updatedAt?: string;
}

export interface ProjectOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  userRole: 'Client' | 'Student';
  requestType: BuildType;
  projectId?: string;
  projectTitle: string;
  category: ProjectCategory;
  budgetRange: string;
  timeline: string;
  requirements: string;
  status: OrderStatus;
  adminNotes?: string;
  deliverableUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  accountType: 'Client' | 'Student';
  role: 'user' | 'admin';
  createdAt: string;
}

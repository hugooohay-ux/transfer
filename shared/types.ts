export enum UserRole {
  DEVELOPER = "developer",
  ADMIN = "admin",
  TEAM_LEADER = "team_leader",
  AGENT = "agent",
}

export enum KeyStatus {
  UNUSED = "unused",
  USED = "used",
  DEACTIVATED = "deactivated",
}

export enum InvoiceStatus {
  DRAFT = "draft",
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  organizationId?: string;
  teamId?: string;
  firstLogin: boolean;
  createdAt: Date;
}

export interface RegistrationKey {
  id: string;
  value: string;
  status: KeyStatus;
  contactName: string;
  contact: {
    phone?: string;
    email?: string;
  };
  organizationId?: string;
  validDays?: number;
  createdAt: Date;
  createdBy: string;
}

export interface Organization {
  id: string;
  name: string;
  createdAt: Date;
  createdByKey: string;
}

export interface Team {
  id: string;
  name: string;
  organizationId: string;
  teamLeaderId?: string;
  createdAt: Date;
}

export interface Employee {
  id: string;
  organizationId: string;
  teamId?: string;
  name: string;
  email?: string;
  phone?: string;
  hourlyRate: number;
  notes?: string;
  createdAt: Date;
}

export interface CustomerCard {
  id: string;
  agentId: string;
  organizationId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  hourlyRate: number;
  createdAt: Date;
}

export interface InvoiceTemplate {
  id: string;
  organizationId: string;
  teamId?: string;
  name: string;
  price: number;
  createdAt: Date;
}

export interface ExtraCharge {
  id: string;
  organizationId: string;
  teamId?: string;
  name: string;
  amount: number;
  createdAt: Date;
}

export interface Invoice {
  id: string;
  agentId: string;
  organizationId: string;
  customerCardId: string;
  hours: number;
  templateItems: { templateId: string; name: string; price: number }[];
  extraCharges: { chargeId: string; name: string; amount: number }[];
  internalComments: string;
  employeeId: string;
  status: InvoiceStatus;
  totalAmount: number;
  createdAt: Date;
  submittedAt?: Date;
  approvedAt?: Date;
  approvedBy?: string;
}

export interface AutoApproveRule {
  id: string;
  organizationId: string;
  agentId: string;
  scope: "all" | "under_amount" | "specific_customer";
  amount?: number;
  customerCardId?: string;
  enabled: boolean;
  createdAt: Date;
}

export interface DeviceSession {
  id: string;
  userId: string;
  organizationId: string;
  browser: string;
  ip: string;
  lastLogin: Date;
  createdAt: Date;
}

export interface AuthSession {
  user: User;
  expiresAt: Date;
}

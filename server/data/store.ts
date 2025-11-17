// In-memory store - in production, replace with database
export const store = {
  users: new Map([
    [
      "1",
      {
        id: "1",
        username: "dev",
        password: "Solig33Dag!",
        role: "developer" as const,
        firstLogin: false,
        createdAt: new Date(),
      },
    ],
  ]),
  registrationKeys: new Map(),
  organizations: new Map(),
  teams: new Map(),
  employees: new Map(),
  customerCards: new Map(),
  invoiceTemplates: new Map(),
  extraCharges: new Map(),
  invoices: new Map(),
  autoApproveRules: new Map(),
  deviceSessions: new Map(),
};

// Helper functions
export function getUserByUsername(username: string): User | undefined {
  for (const user of store.users.values()) {
    if (user.username === username) {
      return user;
    }
  }
  return undefined;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function generateRegistrationKey(): string {
  return Array.from({ length: 32 }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[
      Math.floor(Math.random() * 62)
    ]
  ).join("");
}

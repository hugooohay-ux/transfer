import { RequestHandler } from "express";
import {
  store,
  getUserByUsername,
  generateId,
  generateRegistrationKey,
} from "../data/store";

export const handleLogin: RequestHandler = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const user = getUserByUsername(username);

  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const { password: _pwd, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
};

export const handleRegisterOrganization: RequestHandler = (req, res) => {
  const { organizationName, registrationKey, adminUsername, adminPassword } =
    req.body;

  // Validate registration key
  const key = Array.from(store.registrationKeys.values()).find(
    (k) => k.value === registrationKey
  );

  if (!key) {
    return res.status(400).json({ error: "Invalid registration key" });
  }

  if (key.status !== "unused") {
    return res
      .status(400)
      .json({ error: "Registration key has already been used" });
  }

  // Check if admin username already exists
  if (getUserByUsername(adminUsername)) {
    return res.status(400).json({ error: "Username already exists" });
  }

  // Create organization
  const orgId = generateId();
  const organization = {
    id: orgId,
    name: organizationName,
    createdAt: new Date(),
    createdByKey: registrationKey,
  };
  store.organizations.set(orgId, organization);

  // Create admin user
  const adminId = generateId();
  const adminUser = {
    id: adminId,
    username: adminUsername,
    password: adminPassword,
    role: "admin" as const,
    organizationId: orgId,
    firstLogin: true,
    createdAt: new Date(),
  };
  store.users.set(adminId, adminUser);

  // Mark key as used
  key.status = "used";
  key.organizationId = orgId;

  const { password: _pwd, ...userWithoutPassword } = adminUser;
  res.status(201).json(userWithoutPassword);
};

export const handleGenerateRegistrationKey: RequestHandler = (req, res) => {
  const { contactName, contact, validDays, isTemporary } = req.body;

  // Get user from headers
  const userStr = req.headers["x-user"] as string | undefined;
  let user;

  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch {
      return res.status(401).json({ error: "Invalid user data" });
    }
  }

  // Verify developer access
  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can generate keys" });
  }

  const keyId = generateId();
  const keyValue = generateRegistrationKey();

  const key = {
    id: keyId,
    value: keyValue,
    status: "unused" as const,
    contactName,
    contact: contact || {},
    validDays: isTemporary ? validDays : undefined,
    createdAt: new Date(),
    createdBy: user.id,
  };

  store.registrationKeys.set(keyId, key);
  res.status(201).json(key);
};

export const handleGetRegistrationKeys: RequestHandler = (req, res) => {
  // Get user from headers or query params
  const userStr = req.headers["x-user"] || req.query.user;
  let user;

  if (typeof userStr === "string") {
    try {
      user = JSON.parse(userStr);
    } catch {
      return res.status(401).json({ error: "Invalid user data" });
    }
  }

  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can view keys" });
  }

  const keys = Array.from(store.registrationKeys.values());
  res.json(keys);
};

export const handleGetKeyDetails: RequestHandler = (req, res) => {
  const { keyId } = req.params;

  // Get user from headers or query params
  const userStr = req.headers["x-user"] || req.query.user;
  let user;

  if (typeof userStr === "string") {
    try {
      user = JSON.parse(userStr);
    } catch {
      return res.status(401).json({ error: "Invalid user data" });
    }
  }

  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can view keys" });
  }

  const key = store.registrationKeys.get(keyId);
  if (!key) {
    return res.status(404).json({ error: "Key not found" });
  }

  // Get organization info if key is used
  let organizationName: string | undefined;
  if (key.organizationId) {
    const org = store.organizations.get(key.organizationId);
    organizationName = org?.name;
  }

  // Count users in organization by role
  let adminCount = 0;
  let teamLeaderCount = 0;
  let agentCount = 0;
  let deviceCount = 0;

  if (key.organizationId) {
    for (const orgUser of store.users.values()) {
      if (orgUser.organizationId === key.organizationId) {
        if (orgUser.role === "admin") adminCount++;
        else if (orgUser.role === "team_leader") teamLeaderCount++;
        else if (orgUser.role === "agent") agentCount++;
      }
    }
  }

  res.json({
    ...key,
    organizationName,
    userCounts: {
      admins: adminCount,
      teamLeaders: teamLeaderCount,
      agents: agentCount,
    },
    deviceCount,
  });
};

export const handleDeactivateKey: RequestHandler = (req, res) => {
  const { keyId } = req.params;

  // Get user from headers or body
  let user = (req as any).user;
  if (!user) {
    const userStr = req.headers["x-user"] as string | undefined;
    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch {
        return res.status(401).json({ error: "Invalid user data" });
      }
    }
  }

  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can deactivate keys" });
  }

  const key = store.registrationKeys.get(keyId);
  if (!key) {
    return res.status(404).json({ error: "Key not found" });
  }

  key.status = "deactivated";
  res.json(key);
};

export const handleReactivateKey: RequestHandler = (req, res) => {
  const { keyId } = req.params;

  // Get user from headers or body
  let user = (req as any).user;
  if (!user) {
    const userStr = req.headers["x-user"] as string | undefined;
    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch {
        return res.status(401).json({ error: "Invalid user data" });
      }
    }
  }

  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can reactivate keys" });
  }

  const key = store.registrationKeys.get(keyId);
  if (!key) {
    return res.status(404).json({ error: "Key not found" });
  }

  key.status = "used";
  res.json(key);
};

export const handleDeleteKey: RequestHandler = (req, res) => {
  const { keyId } = req.params;

  // Get user from headers or body
  let user = (req as any).user;
  if (!user) {
    const userStr = req.headers["x-user"] as string | undefined;
    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch {
        return res.status(401).json({ error: "Invalid user data" });
      }
    }
  }

  if (!user || user.role !== "developer") {
    return res.status(403).json({ error: "Only developers can delete keys" });
  }

  const key = store.registrationKeys.get(keyId);
  if (!key) {
    return res.status(404).json({ error: "Key not found" });
  }

  store.registrationKeys.delete(keyId);
  res.json({ success: true, message: "Key deleted successfully" });
};

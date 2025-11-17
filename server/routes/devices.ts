import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

export const handleRecordDeviceSession: RequestHandler = (req, res) => {
  const { browser, ip } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!user.organizationId) {
    return res.status(400).json({ error: "User not part of an organization" });
  }

  // Check if device session already exists
  let existingSession = null;
  for (const session of store.deviceSessions.values()) {
    if (
      session.userId === user.id &&
      session.browser === browser &&
      session.ip === ip
    ) {
      existingSession = session;
      break;
    }
  }

  if (existingSession) {
    // Update last login
    existingSession.lastLogin = new Date();
    res.json(existingSession);
  } else {
    // Create new session
    const sessionId = generateId();
    const session = {
      id: sessionId,
      userId: user.id,
      organizationId: user.organizationId,
      browser,
      ip,
      lastLogin: new Date(),
      createdAt: new Date(),
    };

    store.deviceSessions.set(sessionId, session);
    res.status(201).json(session);
  }
};

export const handleGetDeviceSessions: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;
  const { userId } = req.query;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let sessions = Array.from(store.deviceSessions.values()).filter(
    (s) => s.organizationId === user.organizationId
  );

  if (userId) {
    sessions = sessions.filter((s) => s.userId === userId);
  } else if (user.role === "agent") {
    // Agents only see their own sessions
    sessions = sessions.filter((s) => s.userId === user.id);
  }

  // Sort by last login descending
  sessions.sort((a, b) => new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime());

  res.json(sessions);
};

export const handleGetDeviceSessionsForOrganization: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["admin", "team_leader"].includes(user.role)) {
    return res.status(403).json({ error: "Only admins and team leaders can view device sessions" });
  }

  let sessions = Array.from(store.deviceSessions.values()).filter(
    (s) => s.organizationId === user.organizationId
  );

  // Team leaders only see their team's sessions
  if (user.role === "team_leader") {
    const teamUserIds = Array.from(store.users.values())
      .filter((u) => u.teamId === user.teamId)
      .map((u) => u.id);

    sessions = sessions.filter((s) => teamUserIds.includes(s.userId) || s.userId === user.id);
  }

  // Count devices per user
  const deviceCountByUser: Record<string, number> = {};
  for (const session of sessions) {
    if (!deviceCountByUser[session.userId]) {
      deviceCountByUser[session.userId] = 0;
    }
    deviceCountByUser[session.userId]++;
  }

  res.json({
    totalSessions: sessions.length,
    deviceCountByUser,
    sessions: sessions.sort((a, b) => new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime()),
  });
};

import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

export const handleCreateTeam: RequestHandler = (req, res) => {
  const { name, teamLeaderId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can create teams" });
  }

  if (!name) {
    return res.status(400).json({ error: "Team name is required" });
  }

  const teamId = generateId();
  const team = {
    id: teamId,
    name,
    organizationId: user.organizationId,
    teamLeaderId,
    createdAt: new Date(),
  };

  store.teams.set(teamId, team);
  res.status(201).json(team);
};

export const handleGetTeams: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const teams = Array.from(store.teams.values()).filter(
    (t) => t.organizationId === user.organizationId
  );

  res.json(teams);
};

export const handleUpdateTeam: RequestHandler = (req, res) => {
  const { teamId } = req.params;
  const { name, teamLeaderId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can update teams" });
  }

  const team = store.teams.get(teamId);
  if (!team || team.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Team not found" });
  }

  if (name) team.name = name;
  if (teamLeaderId !== undefined) team.teamLeaderId = teamLeaderId;

  res.json(team);
};

export const handleDeleteTeam: RequestHandler = (req, res) => {
  const { teamId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can delete teams" });
  }

  const team = store.teams.get(teamId);
  if (!team || team.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Team not found" });
  }

  // Delete all agents in the team
  for (const user of store.users.values()) {
    if (user.teamId === teamId) {
      store.users.delete(user.id);
    }
  }

  store.teams.delete(teamId);
  res.json({ success: true });
};

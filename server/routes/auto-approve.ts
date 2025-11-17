import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

export const handleCreateAutoApproveRule: RequestHandler = (req, res) => {
  const { agentId, scope, amount, customerCardId, enabled } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only team leaders and admins can create rules" });
  }

  // Verify the agent exists and belongs to the organization
  const agent = store.users.get(agentId);
  if (!agent || agent.organizationId !== user.organizationId || agent.role !== "agent") {
    return res.status(400).json({ error: "Invalid agent" });
  }

  // Team leaders can only create rules for their team's agents
  if (user.role === "team_leader" && agent.teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot create rules for other team's agents" });
  }

  const ruleId = generateId();
  const rule = {
    id: ruleId,
    organizationId: user.organizationId,
    agentId,
    scope,
    amount: scope === "under_amount" ? amount : undefined,
    customerCardId: scope === "specific_customer" ? customerCardId : undefined,
    enabled: enabled !== false,
    createdAt: new Date(),
  };

  store.autoApproveRules.set(ruleId, rule);
  res.status(201).json(rule);
};

export const handleGetAutoApproveRules: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;
  const { agentId } = req.query;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let rules = Array.from(store.autoApproveRules.values()).filter(
    (r) => r.organizationId === user.organizationId
  );

  if (agentId) {
    rules = rules.filter((r) => r.agentId === agentId);
  }

  // Team leaders can only see rules for their team's agents
  if (user.role === "team_leader") {
    const teamAgentIds = Array.from(store.users.values())
      .filter((u) => u.teamId === user.teamId && u.role === "agent")
      .map((u) => u.id);

    rules = rules.filter((r) => teamAgentIds.includes(r.agentId));
  }

  res.json(rules);
};

export const handleUpdateAutoApproveRule: RequestHandler = (req, res) => {
  const { ruleId } = req.params;
  const { scope, amount, customerCardId, enabled } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const rule = store.autoApproveRules.get(ruleId);
  if (!rule || rule.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Rule not found" });
  }

  // Team leaders can only edit rules for their team's agents
  if (user.role === "team_leader") {
    const agent = store.users.get(rule.agentId);
    if (!agent || agent.teamId !== user.teamId) {
      return res.status(403).json({ error: "Cannot edit rules for other team's agents" });
    }
  }

  if (scope) rule.scope = scope;
  if (amount !== undefined) rule.amount = amount;
  if (customerCardId !== undefined) rule.customerCardId = customerCardId;
  if (enabled !== undefined) rule.enabled = enabled;

  res.json(rule);
};

export const handleDeleteAutoApproveRule: RequestHandler = (req, res) => {
  const { ruleId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const rule = store.autoApproveRules.get(ruleId);
  if (!rule || rule.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Rule not found" });
  }

  // Team leaders can only delete rules for their team's agents
  if (user.role === "team_leader") {
    const agent = store.users.get(rule.agentId);
    if (!agent || agent.teamId !== user.teamId) {
      return res.status(403).json({ error: "Cannot delete rules for other team's agents" });
    }
  }

  store.autoApproveRules.delete(ruleId);
  res.json({ success: true });
};

import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

// Invoice Templates
export const handleCreateInvoiceTemplate: RequestHandler = (req, res) => {
  const { name, price, teamId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only team leaders and admins can create templates" });
  }

  if (!name || price === undefined) {
    return res.status(400).json({ error: "Name and price are required" });
  }

  // Team leaders can only create templates for their team
  if (user.role === "team_leader" && teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot create templates for other teams" });
  }

  const templateId = generateId();
  const template = {
    id: templateId,
    organizationId: user.organizationId,
    teamId: user.role === "team_leader" ? user.teamId : teamId,
    name,
    price,
    createdAt: new Date(),
  };

  store.invoiceTemplates.set(templateId, template);
  res.status(201).json(template);
};

export const handleGetInvoiceTemplates: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let templates = Array.from(store.invoiceTemplates.values()).filter(
    (t) => t.organizationId === user.organizationId
  );

  // Team leaders and agents only see org-wide and their team's templates
  if (user.role === "team_leader" || user.role === "agent") {
    templates = templates.filter((t) => !t.teamId || t.teamId === user.teamId);
  }

  res.json(templates);
};

export const handleUpdateInvoiceTemplate: RequestHandler = (req, res) => {
  const { templateId } = req.params;
  const { name, price } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const template = store.invoiceTemplates.get(templateId);
  if (!template || template.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Template not found" });
  }

  // Team leaders can only edit their team's templates
  if (user.role === "team_leader" && template.teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot edit other team's templates" });
  }

  if (name) template.name = name;
  if (price !== undefined) template.price = price;

  res.json(template);
};

export const handleDeleteInvoiceTemplate: RequestHandler = (req, res) => {
  const { templateId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const template = store.invoiceTemplates.get(templateId);
  if (!template || template.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Template not found" });
  }

  // Team leaders can only delete their team's templates
  if (user.role === "team_leader" && template.teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot delete other team's templates" });
  }

  store.invoiceTemplates.delete(templateId);
  res.json({ success: true });
};

// Extra Charges
export const handleCreateExtraCharge: RequestHandler = (req, res) => {
  const { name, amount, teamId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only team leaders and admins can create extra charges" });
  }

  if (!name || amount === undefined) {
    return res.status(400).json({ error: "Name and amount are required" });
  }

  // Team leaders can only create charges for their team
  if (user.role === "team_leader" && teamId !== user.teamId) {
    return res.status(403).json({ error: "Cannot create charges for other teams" });
  }

  const chargeId = generateId();
  const charge = {
    id: chargeId,
    organizationId: user.organizationId,
    teamId: user.role === "team_leader" ? user.teamId : teamId,
    name,
    amount,
    createdAt: new Date(),
  };

  store.extraCharges.set(chargeId, charge);
  res.status(201).json(charge);
};

export const handleGetExtraCharges: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let charges = Array.from(store.extraCharges.values()).filter(
    (c) => c.organizationId === user.organizationId
  );

  // Team leaders and agents only see org-wide and their team's charges
  if (user.role === "team_leader" || user.role === "agent") {
    charges = charges.filter((c) => !c.teamId || c.teamId === user.teamId);
  }

  res.json(charges);
};

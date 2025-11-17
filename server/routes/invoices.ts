import { RequestHandler } from "express";
import { store, generateId } from "../data/store";
import { InvoiceStatus } from "../../shared/types";

export const handleCreateInvoice: RequestHandler = (req, res) => {
  const { customerCardId, hours, templateItems, extraCharges, internalComments, employeeId } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (user.role !== "agent") {
    return res.status(403).json({ error: "Only agents can create invoices" });
  }

  const card = store.customerCards.get(customerCardId);
  if (!card || card.organizationId !== user.organizationId || card.agentId !== user.id) {
    return res.status(400).json({ error: "Invalid customer card" });
  }

  const invoiceId = generateId();
  let totalAmount = hours * card.hourlyRate;

  // Add template items
  templateItems?.forEach((item: any) => {
    totalAmount += item.price;
  });

  // Add extra charges
  extraCharges?.forEach((charge: any) => {
    totalAmount += charge.amount;
  });

  const invoice = {
    id: invoiceId,
    agentId: user.id,
    organizationId: user.organizationId,
    customerCardId,
    hours,
    templateItems: templateItems || [],
    extraCharges: extraCharges || [],
    internalComments: internalComments || "",
    employeeId,
    status: "draft" as InvoiceStatus,
    totalAmount,
    createdAt: new Date(),
  };

  store.invoices.set(invoiceId, invoice);
  res.status(201).json(invoice);
};

export const handleGetInvoices: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;
  const { agentId, status } = req.query;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let invoices = Array.from(store.invoices.values()).filter(
    (i) => i.organizationId === user.organizationId
  );

  // Filter by agent if provided
  if (agentId) {
    invoices = invoices.filter((i) => i.agentId === agentId);
  }

  // Filter by status if provided
  if (status) {
    invoices = invoices.filter((i) => i.status === status);
  }

  // Agents only see their own invoices
  if (user.role === "agent") {
    invoices = invoices.filter((i) => i.agentId === user.id);
  }

  res.json(invoices);
};

export const handleSubmitInvoice: RequestHandler = (req, res) => {
  const { invoiceId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const invoice = store.invoices.get(invoiceId);
  if (!invoice || invoice.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  if (user.role === "agent" && invoice.agentId !== user.id) {
    return res.status(403).json({ error: "Cannot submit other agent's invoices" });
  }

  // Check auto-approve rules
  const autoApproveRules = Array.from(store.autoApproveRules.values()).filter(
    (r) => r.agentId === invoice.agentId && r.enabled
  );

  let shouldAutoApprove = false;

  for (const rule of autoApproveRules) {
    if (rule.scope === "all") {
      shouldAutoApprove = true;
      break;
    } else if (rule.scope === "under_amount" && rule.amount && invoice.totalAmount <= rule.amount) {
      shouldAutoApprove = true;
      break;
    } else if (rule.scope === "specific_customer" && rule.customerCardId === invoice.customerCardId) {
      shouldAutoApprove = true;
      break;
    }
  }

  invoice.status = shouldAutoApprove ? "approved" : "pending";
  invoice.submittedAt = new Date();

  if (shouldAutoApprove) {
    invoice.approvedAt = new Date();
    invoice.approvedBy = "auto-approve";
  }

  res.json(invoice);
};

export const handleApproveInvoice: RequestHandler = (req, res) => {
  const { invoiceId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only team leaders and admins can approve invoices" });
  }

  const invoice = store.invoices.get(invoiceId);
  if (!invoice || invoice.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  // Team leaders can only approve invoices from their team
  if (user.role === "team_leader") {
    const agent = store.users.get(invoice.agentId);
    if (!agent || agent.teamId !== user.teamId) {
      return res.status(403).json({ error: "Cannot approve invoices from other teams" });
    }
  }

  invoice.status = "approved";
  invoice.approvedAt = new Date();
  invoice.approvedBy = user.id;

  res.json(invoice);
};

export const handleRejectInvoice: RequestHandler = (req, res) => {
  const { invoiceId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only team leaders and admins can reject invoices" });
  }

  const invoice = store.invoices.get(invoiceId);
  if (!invoice || invoice.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  invoice.status = "rejected";
  res.json(invoice);
};

export const handleGetInvoicesByStatus: RequestHandler = (req, res) => {
  const { status } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let invoices = Array.from(store.invoices.values()).filter(
    (i) => i.organizationId === user.organizationId && i.status === status
  );

  // Team leaders only see their team's invoices
  if (user.role === "team_leader") {
    const teamMemberIds = Array.from(store.users.values())
      .filter((u) => u.teamId === user.teamId)
      .map((u) => u.id);

    invoices = invoices.filter((i) => teamMemberIds.includes(i.agentId));
  }

  res.json(invoices);
};

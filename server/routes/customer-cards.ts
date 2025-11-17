import { RequestHandler } from "express";
import { store, generateId } from "../data/store";

export const handleCreateCustomerCard: RequestHandler = (req, res) => {
  const { name, address, phone, email, hourlyRate } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  if (!["agent", "team_leader", "admin"].includes(user.role)) {
    return res.status(403).json({ error: "Only agents and above can create customer cards" });
  }

  if (!name || !address || !phone || !email || hourlyRate === undefined) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const cardId = generateId();
  const agentId = user.role === "agent" ? user.id : req.body.agentId;

  const card = {
    id: cardId,
    agentId,
    organizationId: user.organizationId,
    name,
    address,
    phone,
    email,
    hourlyRate,
    createdAt: new Date(),
  };

  store.customerCards.set(cardId, card);
  res.status(201).json(card);
};

export const handleGetCustomerCards: RequestHandler = (req, res) => {
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  let cards = Array.from(store.customerCards.values()).filter(
    (c) => c.organizationId === user.organizationId
  );

  // Agents only see their own cards
  if (user.role === "agent") {
    cards = cards.filter((c) => c.agentId === user.id);
  }

  res.json(cards);
};

export const handleUpdateCustomerCard: RequestHandler = (req, res) => {
  const { cardId } = req.params;
  const { name, address, phone, email, hourlyRate } = req.body;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const card = store.customerCards.get(cardId);
  if (!card || card.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Customer card not found" });
  }

  // Agents can only edit their own cards
  if (user.role === "agent" && card.agentId !== user.id) {
    return res.status(403).json({ error: "Cannot edit other agent's cards" });
  }

  if (name) card.name = name;
  if (address) card.address = address;
  if (phone) card.phone = phone;
  if (email) card.email = email;
  if (hourlyRate !== undefined) card.hourlyRate = hourlyRate;

  res.json(card);
};

export const handleDeleteCustomerCard: RequestHandler = (req, res) => {
  const { cardId } = req.params;
  const userStr = req.headers["x-user"] as string | undefined;

  if (!userStr) return res.status(401).json({ error: "Unauthorized" });

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return res.status(401).json({ error: "Invalid user data" });
  }

  const card = store.customerCards.get(cardId);
  if (!card || card.organizationId !== user.organizationId) {
    return res.status(404).json({ error: "Customer card not found" });
  }

  // Agents can only delete their own cards
  if (user.role === "agent" && card.agentId !== user.id) {
    return res.status(403).json({ error: "Cannot delete other agent's cards" });
  }

  store.customerCards.delete(cardId);
  res.json({ success: true });
};
